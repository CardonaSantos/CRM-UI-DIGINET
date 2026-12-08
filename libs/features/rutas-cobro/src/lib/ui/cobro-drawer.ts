import { ChangeDetectionStrategy, Component, computed, effect, inject, input, model, output, signal, untracked } from '@angular/core';
import { FormField, submit } from '@angular/forms/signals';
import { provideIcons } from '@ng-icons/core';
import { lucidePrinter } from '@ng-icons/lucide';
import { AppAlert, AppButton, AppConfirm, AppDrawer, AppField, AppFormActions, AppInput, AppNumberInput, AppSelect, formatMoney, serverFieldErrors } from '@nova/app';
import { METODOS_COBRO, METODO_PAGO } from '@nova/core/facturacion';
import { toApiError } from '@nova/shared/util';
import { COBRO_IMPOSIBLE, type ClienteEnCobro, type CobroRegistrado } from '../data-access/rutas-cobro.models';
import { injectCobrar } from '../data-access/rutas-cobro.queries';
import { cobroBody, cobroForm, cobroInicial } from './cobro-form';
import { mes } from './ruta-textos';

/** Cobrar en la puerta: el formulario y, al terminar, el comprobante a un toque. */
@Component({
  selector: 'nv-cobro-drawer',
  imports: [AppDrawer, AppField, AppNumberInput, AppSelect, AppInput, AppFormActions, AppAlert, AppButton, FormField],
  providers: [provideIcons({ lucidePrinter })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-drawer #drawer title="Cobrar" side="right" size="form" [padded]="true" [unsaved]="!hecho() && cobro.f().dirty()" [(open)]="open">
      @if (cliente(); as c) {
        @if (hecho(); as pago) {
          <div class="flex flex-col gap-4">
            <app-alert tone="success" title="Pago registrado">
              {{ dinero(pago.monto) }} de {{ c.nombreCompleto }}.
              {{ pago.saldoPendiente > 0 ? 'A esa factura le quedan ' + dinero(pago.saldoPendiente) + '.' : 'La factura quedó pagada.' }}
            </app-alert>
            <app-button size="lg" [block]="true" leftIcon="lucidePrinter" (click)="comprobante.emit(pago.facturaId)">Imprimir comprobante</app-button>
            <app-button variant="outline" [block]="true" (click)="open.set(false)">Listo</app-button>
          </div>
        } @else {
          <form class="flex flex-col gap-4" novalidate (submit)="onSubmit($event, c)">
            <div class="min-w-0">
              <p class="font-semibold break-words">{{ c.nombreCompleto }}</p>
              <p class="text-muted-foreground text-sm">Debe {{ dinero(c.saldoPendiente) }}</p>
            </div>
            @if (dudoso()) {
              <app-alert tone="warning" title="No hubo respuesta clara">Antes de volver a cobrar, revisa si el saldo ya bajó.</app-alert>
            }
            <app-field label="Factura" for="cobro-factura" [field]="cobro.f.facturaId">
              <app-select inputId="cobro-factura" [options]="facturas()" [value]="cobro.model().facturaId" (valueChange)="elegir($event)" />
            </app-field>
            <app-field label="Monto (Q)" for="cobro-monto" [hint]="saldo()" [field]="cobro.f.montoPagado">
              <app-number-input inputId="cobro-monto" [decimals]="2" [formField]="cobro.f.montoPagado" />
            </app-field>
            <app-field label="Método de pago" for="cobro-metodo" [field]="cobro.f.metodoPago">
              <app-select inputId="cobro-metodo" [options]="metodos" [formField]="cobro.f.metodoPago" />
            </app-field>
            @if (cobro.model().metodoPago === 'DEPOSITO') {
              <app-field label="N.º de boleta o transferencia" for="cobro-boleta" [field]="cobro.f.numeroBoleta">
                <app-input inputId="cobro-boleta" autocomplete="off" [formField]="cobro.f.numeroBoleta" />
              </app-field>
            }
            <app-form-actions submitLabel="Registrar pago" [loading]="registrar.isPending()" (cancelled)="drawer.requestClose()" />
          </form>
        }
      }
    </app-drawer>
  `,
})
export class CobroDrawer {
  private readonly confirm = inject(AppConfirm);

  readonly rutaId = input.required<number>();
  readonly cliente = input.required<ClienteEnCobro | null>();
  readonly open = model(false);
  readonly comprobante = output<number>();

  protected readonly registrar = injectCobrar();
  protected readonly dinero = formatMoney;
  protected readonly metodos = METODOS_COBRO.map((value) => ({ value, label: METODO_PAGO[value] }));
  protected readonly cobro = cobroForm(() => this.cliente());
  protected readonly hecho = signal<(CobroRegistrado & { monto: number }) | null>(null);
  protected readonly dudoso = signal(false);

  protected readonly facturas = computed(() =>
    (this.cliente()?.facturas ?? []).map((f) => ({ value: f.id, label: `${mes(f.periodo)} · debe ${formatMoney(f.saldoPendiente)}` })),
  );
  protected readonly saldo = computed(() => {
    const factura = this.cobro.factura();
    return factura ? `Saldo de la factura: ${formatMoney(factura.saldoPendiente)}` : '';
  });

  constructor() {
    // Cada apertura empieza de cero; una recarga de datos no pisa lo escrito.
    effect(() => {
      if (!this.open()) return;
      untracked(() => {
        this.hecho.set(null);
        this.dudoso.set(false);
        this.cobro.f().reset(cobroInicial(this.cliente()?.facturas[0]));
      });
    });
  }

  /** Al cambiar de factura se propone su saldo. */
  protected elegir(id: number | null): void {
    const factura = this.cliente()?.facturas.find((f) => f.id === id);
    this.cobro.model.update((v) => ({ ...v, facturaId: id, montoPagado: factura?.saldoPendiente ?? v.montoPagado }));
    this.cobro.f.facturaId().markAsDirty();
  }

  protected onSubmit(event: Event, cliente: ClienteEnCobro): void {
    event.preventDefault();
    void submit(this.cobro.f, async () => {
      const pago = cobroBody(this.cobro.model(), this.rutaId(), cliente.id);
      const periodo = this.cobro.factura()?.periodo;
      const seguro = await this.confirm.ask({
        title: `¿Registrar un pago de ${formatMoney(pago.montoPagado)}?`,
        description: [cliente.nombreCompleto, periodo && mes(periodo), METODO_PAGO[pago.metodoPago]].filter(Boolean).join(' · '),
        confirmLabel: 'Registrar pago',
      });
      if (!seguro) return undefined;
      try {
        const registrado = await this.registrar.mutateAsync(pago);
        this.hecho.set({ ...registrado, monto: pago.montoPagado });
      } catch (error) {
        const { codigo, status } = toApiError(error);
        if (COBRO_IMPOSIBLE.includes(codigo)) this.open.set(false);
        this.dudoso.set(status === 0 || status >= 500);
        return serverFieldErrors(this.cobro.f, error, { facturaInternetId: 'facturaId' });
      }
      return undefined;
    });
  }
}
