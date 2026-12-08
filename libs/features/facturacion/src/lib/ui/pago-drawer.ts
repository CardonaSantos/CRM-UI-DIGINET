import { ChangeDetectionStrategy, Component, effect, inject, input, model, signal, untracked } from '@angular/core';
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
  AppToast,
  formatMoney,
  serverFieldErrors,
} from '@nova/app';
import { METODOS_COBRO, METODO_PAGO } from '@nova/core/facturacion';
import type { FacturaDetalle } from '../data-access/facturacion.models';
import { injectRegistrarPago } from '../data-access/facturacion.queries';
import { nombreCliente } from './factura-detalle-datos';
import { type PagoValor, pagoBody, pagoInicial, pagoReglas } from './pago-form';

/** Registrar un pago sin salir de la factura. Quien cobra lo pone el servidor. */
@Component({
  selector: 'nv-pago-drawer',
  imports: [AppDrawer, AppField, AppNumberInput, AppSelect, AppInput, AppDatePicker, AppFormActions, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-drawer #drawer title="Registrar pago" side="right" size="form" [padded]="true" [unsaved]="f().dirty()" [(open)]="open">
      <form class="flex flex-col gap-4" novalidate (submit)="onSubmit($event)">
        <app-field label="Monto (Q)" for="pago-monto" [hint]="'Saldo pendiente: ' + dinero(factura().saldoPendiente)" [field]="f.montoPagado">
          <app-number-input inputId="pago-monto" [decimals]="2" [formField]="f.montoPagado" />
        </app-field>
        <app-field label="Método de pago" for="pago-metodo" [field]="f.metodoPago">
          <app-select inputId="pago-metodo" [options]="metodos" [formField]="f.metodoPago" />
        </app-field>
        @if (f.metodoPago().value() === 'DEPOSITO') {
          <app-field label="N.º de boleta o transferencia" for="pago-boleta" [field]="f.numeroBoleta">
            <app-input inputId="pago-boleta" [formField]="f.numeroBoleta" />
          </app-field>
        }
        <app-field label="Fecha del pago" for="pago-fecha" [field]="f.fecha">
          <app-date-picker inputId="pago-fecha" [maxDate]="hoy" [formField]="f.fecha" />
        </app-field>
        <app-form-actions submitLabel="Registrar pago" [loading]="registrar.isPending()" (cancelled)="drawer.requestClose()" />
      </form>
    </app-drawer>
  `,
})
export class PagoDrawer {
  private readonly confirm = inject(AppConfirm);
  private readonly toast = inject(AppToast);

  readonly factura = input.required<FacturaDetalle>();
  readonly open = model(false);

  protected readonly registrar = injectRegistrarPago();
  protected readonly hoy = new Date();
  protected readonly dinero = formatMoney;
  protected readonly metodos = METODOS_COBRO.map((value) => ({ value, label: METODO_PAGO[value] }));
  private readonly model = signal<PagoValor>(pagoInicial(0));
  protected readonly f = form(this.model, pagoReglas(() => this.factura().saldoPendiente));

  constructor() {
    // Cada apertura propone el saldo del momento; una recarga no pisa lo escrito.
    effect(() => {
      if (this.open()) untracked(() => this.f().reset(pagoInicial(this.factura().saldoPendiente)));
    });
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.f, async () => {
      const factura = this.factura();
      const pago = pagoBody(this.model(), factura);
      const seguro = await this.confirm.ask({
        title: `¿Registrar un pago de ${formatMoney(pago.montoPagado)}?`,
        description: `${nombreCliente(factura.cliente)} · ${METODO_PAGO[pago.metodoPago]}`,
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
