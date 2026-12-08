import { ChangeDetectionStrategy, Component, computed, effect, inject, input, model, signal, untracked } from '@angular/core';
import { FormField, form, submit } from '@angular/forms/signals';
import {
  AppConfirm,
  AppDatePicker,
  AppDrawer,
  AppField,
  AppFormActions,
  AppInput,
  AppNumberInput,
  AppSelect,
  AppTextarea,
  AppToast,
  formatDate,
  formatMoney,
  serverFieldErrors,
} from '@nova/app';
import { METODOS_COBRO, METODO_PAGO } from '@nova/core/facturacion';
import type { CreditoDetalle, Cuota } from '../data-access/creditos.models';
import { injectRegistrarPagoCredito } from '../data-access/creditos.queries';
import { type PagoCreditoValor, cuotasPorPagar, pagoCreditoBody, pagoCreditoInicial, pagoCreditoReglas, saldoDeCuota } from './pago-credito-form';

/** Registrar un pago sin salir del crédito. Quien registra lo pone el servidor. */
@Component({
  selector: 'nv-pago-credito-drawer',
  imports: [AppDrawer, AppField, AppNumberInput, AppSelect, AppInput, AppTextarea, AppDatePicker, AppFormActions, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-drawer #drawer title="Registrar pago" side="right" size="form" [padded]="true" [unsaved]="f().dirty()" [(open)]="open">
      <form class="flex flex-col gap-4" novalidate (submit)="onSubmit($event)">
        <app-field label="Cuota" for="pc-cuota" [field]="f.cuotaId">
          <app-select inputId="pc-cuota" [options]="opciones()" [formField]="f.cuotaId" />
        </app-field>
        <app-field label="Monto (Q)" for="pc-monto" [hint]="falta()" [field]="f.monto">
          <app-number-input inputId="pc-monto" [decimals]="2" [formField]="f.monto" />
        </app-field>
        <app-field label="Método de pago" for="pc-metodo" [field]="f.metodoPago">
          <app-select inputId="pc-metodo" [options]="metodos" [formField]="f.metodoPago" />
        </app-field>
        <app-field label="Fecha del pago" for="pc-fecha" [field]="f.fecha">
          <app-date-picker inputId="pc-fecha" [maxDate]="hoy" [formField]="f.fecha" />
        </app-field>
        <app-field label="Referencia (opcional)" for="pc-ref" hint="N.º de boleta o transferencia" [field]="f.referencia">
          <app-input inputId="pc-ref" [formField]="f.referencia" />
        </app-field>
        <app-field label="Observación (opcional)" for="pc-obs" [field]="f.observacion">
          <app-textarea inputId="pc-obs" [formField]="f.observacion" />
        </app-field>
        <app-form-actions submitLabel="Registrar pago" [loading]="registrar.isPending()" (cancelled)="drawer.requestClose()" />
      </form>
    </app-drawer>
  `,
})
export class PagoCreditoDrawer {
  private readonly confirm = inject(AppConfirm);
  private readonly toast = inject(AppToast);

  readonly credito = input.required<CreditoDetalle>();
  /** Cuota que se propone al abrir (la de la fila elegida o la próxima). */
  readonly cuota = input<Cuota | null>(null);
  readonly open = model(false);

  protected readonly registrar = injectRegistrarPagoCredito(() => this.credito().id);
  protected readonly hoy = new Date();
  protected readonly metodos = METODOS_COBRO.map((value) => ({ value, label: METODO_PAGO[value] }));
  private readonly pendientes = computed(() => cuotasPorPagar(this.credito().cuotas));
  protected readonly opciones = computed(() =>
    this.pendientes().map((c) => ({ value: c.id, label: `Cuota ${c.numeroCuota} · vence ${formatDate(c.fechaVenc)} · falta ${formatMoney(saldoDeCuota(c))}` })),
  );
  private readonly model = signal<PagoCreditoValor>(pagoCreditoInicial(null));
  protected readonly f = form(this.model, pagoCreditoReglas(() => this.pendientes()));
  protected readonly falta = computed(() => {
    const c = this.pendientes().find((x) => x.id === this.model().cuotaId);
    return c ? `Falta de la cuota: ${formatMoney(saldoDeCuota(c))}` : undefined;
  });

  constructor() {
    // Cada apertura propone la cuota elegida o la primera que falta; una recarga no pisa lo escrito.
    effect(() => {
      if (!this.open()) return;
      untracked(() => this.f().reset(pagoCreditoInicial(this.cuota() ?? this.pendientes()[0] ?? null)));
    });
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.f, async () => {
      const pago = pagoCreditoBody(this.model());
      const cuota = this.pendientes().find((c) => c.id === pago.cuotaId);
      const seguro = await this.confirm.ask({
        title: `¿Registrar un pago de ${formatMoney(pago.monto)}?`,
        description: `${this.credito().clienteNombre} · cuota ${cuota?.numeroCuota ?? ''} · ${METODO_PAGO[pago.metodoPago] ?? pago.metodoPago}`,
        confirmLabel: 'Registrar pago',
      });
      if (!seguro) return undefined;
      try {
        await this.registrar.mutateAsync(pago);
      } catch (error) {
        return serverFieldErrors(this.f, error, { fechaPago: 'fecha' });
      }
      this.toast.success('Pago registrado');
      this.open.set(false);
      return undefined;
    });
  }
}
