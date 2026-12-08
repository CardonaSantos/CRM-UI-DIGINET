import { ChangeDetectionStrategy, Component, effect, inject, input, model, signal, untracked } from '@angular/core';
import { FormField, form, required, submit, validate } from '@angular/forms/signals';
import {
  AppDialog,
  AppField,
  AppFormActions,
  AppInput,
  AppNumberInput,
  AppToast,
  formatMoney,
  serverFieldErrors,
} from '@nova/app';
import { toApiError } from '@nova/shared/util';
import { type PlanInternetDetalle, SERVICIO_DESAPARECIDO } from '../data-access/servicios.models';
import { injectCambiarPrecio } from '../data-access/servicios.queries';
import { precioRules } from './formulario';

const VACIO = { precio: null as number | null, contrasenaActual: '' };

/** A quién alcanza el precio nuevo. */
export function alcancePrecio({ clientes, clientesFacturables }: PlanInternetDetalle): string {
  if (!clientes) return 'Ningún cliente tiene este plan.';
  const quienes = clientes === 1 ? 'El cliente del plan pagará' : `Los ${clientes} clientes del plan pagarán`;
  return `${quienes} el precio nuevo desde la siguiente factura (hoy se factura a ${clientesFacturables}). Las facturas ya generadas no cambian.`;
}

/** Precio nuevo y contraseña, en un solo paso. */
@Component({
  selector: 'nv-precio-dialog',
  imports: [AppDialog, AppField, AppInput, AppNumberInput, AppFormActions, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-dialog #dialog title="Cambiar precio" [description]="alcance(plan())" [unsaved]="f().dirty()" [(open)]="open">
      <form class="flex flex-col gap-4" novalidate (submit)="onSubmit($event)">
        <p class="text-sm">
          Precio actual: <span class="font-semibold tabular-nums">{{ money(plan().precio) }}</span>
        </p>
        <app-field label="Precio nuevo (Q)" for="precio-nuevo" [field]="f.precio">
          <app-number-input inputId="precio-nuevo" [decimals]="2" [formField]="f.precio" />
        </app-field>
        <app-field label="Tu contraseña" for="precio-contrasena" [field]="f.contrasenaActual">
          <app-input inputId="precio-contrasena" type="password" autocomplete="current-password" [formField]="f.contrasenaActual" />
        </app-field>
        <app-form-actions submitLabel="Cambiar precio" [loading]="cambiar.isPending()" (cancelled)="dialog.requestClose()" />
      </form>
    </app-dialog>
  `,
})
export class PrecioDialog {
  private readonly toast = inject(AppToast);
  protected readonly cambiar = injectCambiarPrecio();

  readonly open = model(false);
  readonly plan = input.required<PlanInternetDetalle>();

  protected readonly money = formatMoney;
  protected readonly alcance = alcancePrecio;

  private readonly model = signal(VACIO);
  protected readonly f = form(this.model, (p) => {
    precioRules(p.precio);
    validate(p.precio, ({ value }) =>
      value() === this.plan().precio ? { kind: 'same', message: 'Es el precio actual' } : null,
    );
    required(p.contrasenaActual, { message: 'Ingresa tu contraseña' });
  });

  constructor() {
    // Cada apertura empieza vacía: la contraseña no se queda en memoria.
    effect(() => {
      this.open();
      untracked(() => this.f().reset(VACIO));
    });
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.f, async () => {
      const { precio, contrasenaActual } = this.model();
      try {
        await this.cambiar.mutateAsync({ id: this.plan().id, body: { precio: precio ?? 0, contrasenaActual } });
      } catch (error) {
        if (SERVICIO_DESAPARECIDO.includes(toApiError(error).codigo)) this.open.set(false);
        return serverFieldErrors(this.f, error);
      }
      this.toast.success('Precio actualizado');
      this.open.set(false);
      return undefined;
    });
  }
}
