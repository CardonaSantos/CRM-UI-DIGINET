import { ChangeDetectionStrategy, Component, computed, effect, inject, input, numberAttribute, signal, untracked } from '@angular/core';
import { FormField, form, submit } from '@angular/forms/signals';
import { Router } from '@angular/router';
import {
  AppAlert,
  AppConfirm,
  AppContainer,
  AppDataReady,
  AppDataState,
  AppDatePicker,
  AppField,
  AppFormActions,
  AppNumberInput,
  AppPage,
  AppSection,
  AppStack,
  AppTextarea,
  AppToast,
  confirmSave,
  formatMoney,
  injectUnsavedChanges,
  serverFieldErrors,
} from '@nova/app';
import type { FacturaEdicion } from '../data-access/facturacion.models';
import { injectActualizarFactura, injectFacturaEdicion } from '../data-access/facturacion.queries';
import { nombreCliente } from '../ui/factura-detalle-datos';
import { FACTURA_VACIA, type FacturaValor, facturaCambios, facturaReglas, facturaValor } from '../ui/factura-form';

/** Editar monto, fecha y detalle. El estado y el saldo salen de los pagos. */
@Component({
  selector: 'nv-factura-edit-page',
  imports: [AppPage, AppContainer, AppSection, AppStack, AppAlert, AppDataState, AppDataReady, AppField, AppNumberInput, AppDatePicker, AppTextarea, AppFormActions, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page [title]="titulo()" [backLink]="detalle()" [breadcrumbs]="migas()">
      <app-container size="sm">
        <app-data-state [query]="factura" loadingShape="block" [loadingLines]="5">
          <ng-template appDataReady let-datos>
            @if (datos.estadoFacturaInternet === 'ANULADA') {
              <app-alert tone="warning">Factura anulada: reactívala desde su detalle para editarla.</app-alert>
            } @else {
              <form novalidate (submit)="onSubmit($event)">
                <app-section [title]="cliente(datos)">
                  <app-stack gap="md">
                    <app-field label="Monto (Q)" for="factura-monto" [hint]="pagado(datos)" [field]="f.montoPago">
                      <app-number-input inputId="factura-monto" [decimals]="2" [formField]="f.montoPago" />
                    </app-field>
                    <app-field label="Fecha en que debe pagarse" for="factura-vence" [field]="f.fechaPagoEsperada">
                      <app-date-picker inputId="factura-vence" [formField]="f.fechaPagoEsperada" />
                    </app-field>
                    <app-field label="Detalle" for="factura-detalle" [field]="f.detalleFactura">
                      <app-textarea inputId="factura-detalle" [formField]="f.detalleFactura" />
                    </app-field>
                    <app-form-actions submitLabel="Guardar cambios" [loading]="guardar.isPending()" (cancelled)="volver()" />
                  </app-stack>
                </app-section>
              </form>
            }
          </ng-template>
        </app-data-state>
      </app-container>
    </app-page>
  `,
})
export class FacturaEditPage {
  private readonly router = inject(Router);
  private readonly confirm = inject(AppConfirm);
  private readonly toast = inject(AppToast);

  /** `:id` de la ruta. */
  readonly id = input.required({ transform: numberAttribute });

  protected readonly factura = injectFacturaEdicion(() => this.id());
  protected readonly guardar = injectActualizarFactura();
  private readonly model = signal<FacturaValor>(FACTURA_VACIA);
  /** Con lo que se llenó el formulario: contra esto se mide qué cambió. */
  private readonly inicial = signal<FacturaValor | null>(null);
  protected readonly f = form(
    this.model,
    facturaReglas(
      () => this.factura.data()?.totalPagado ?? 0,
      () => !!this.inicial()?.fechaPagoEsperada,
    ),
  );
  readonly unsaved = injectUnsavedChanges(() => this.f().dirty());

  protected readonly titulo = computed(() => `Editar factura #${this.id()}`);
  protected readonly detalle = computed(() => `/facturas/${this.id()}`);
  protected readonly migas = computed(() => [{ label: 'Facturas', link: '/facturas' }, { label: `#${this.id()}`, link: this.detalle() }, { label: 'Editar' }]);
  protected readonly cliente = (f: FacturaEdicion) => nombreCliente(f.cliente);
  protected readonly pagado = (f: FacturaEdicion) => (f.totalPagado > 0 ? `Ya pagado: ${formatMoney(f.totalPagado)}` : 'Sin pagos todavía');

  constructor() {
    effect(() => {
      const f = this.factura.data();
      if (!f) return;
      untracked(() => {
        // Una recarga no pisa lo escrito.
        if (this.f().dirty()) return;
        const valor = facturaValor(f);
        this.inicial.set(valor);
        this.f().reset(valor);
      });
    });
  }

  protected volver(): void {
    void this.router.navigate(['/facturas', this.id()]);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.f, async () => {
      const antes = this.inicial();
      const cambios = antes && facturaCambios(antes, this.model());
      if (!cambios) {
        this.unsaved.markSaved();
        this.volver();
        return undefined;
      }
      if (!(await confirmSave(this.confirm, `de la factura #${this.id()}`, { description: 'El saldo y el estado se recalculan.' }))) return undefined;
      try {
        await this.guardar.mutateAsync({ id: this.id(), cambios });
      } catch (error) {
        return serverFieldErrors(this.f, error);
      }
      this.unsaved.markSaved();
      this.toast.success('Factura guardada');
      await this.router.navigate(['/facturas', this.id()], { replaceUrl: true });
      return undefined;
    });
  }
}
