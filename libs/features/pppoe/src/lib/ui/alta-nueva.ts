import { ChangeDetectionStrategy, Component, effect, inject, input, output, signal, untracked } from '@angular/core';
import { form, required, submit } from '@angular/forms/signals';
import { AppAlert, AppConfirm, AppFormActions, AppSection, AppStack, AppToast, serverFieldErrors } from '@nova/app';
import { injectClientesOpciones } from '@nova/core/catalogs';
import { injectPrealta } from '../data-access/alta.queries';
import { AltaDestinoCampos } from './alta-destino-campos';

interface Formulario {
  clienteId: number | null;
  planId: number | null;
  routerId: number | null;
}

/** Cuenta nueva: se genera el usuario y la contraseña; el router no se toca hasta activarla. */
@Component({
  selector: 'nv-alta-nueva',
  imports: [AppStack, AppSection, AppAlert, AppFormActions, AltaDestinoCampos],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form novalidate (submit)="onSubmit($event)">
      <app-stack gap="md">
        <app-alert tone="info">Se genera el usuario y la contraseña. El router no se toca hasta que actives el servicio desde la cuenta.</app-alert>
        <app-section title="Cuenta">
          <nv-alta-destino-campos prefijo="nueva" [cliente]="f.clienteId" [plan]="f.planId" [router]="f.routerId" />
        </app-section>
        <app-form-actions submitLabel="Preparar cuenta" [loading]="prealta.isPending()" (cancelled)="cancelar.emit()" />
      </app-stack>
    </form>
  `,
})
export class AltaNueva {
  private readonly confirm = inject(AppConfirm);
  private readonly toast = inject(AppToast);
  private readonly clientes = injectClientesOpciones(() => true);
  protected readonly prealta = injectPrealta();

  readonly clienteInicial = input<number | null>(null);
  readonly creada = output<number>();
  readonly cancelar = output();

  private readonly model = signal<Formulario>({ clienteId: null, planId: null, routerId: null });
  readonly f = form(this.model, (p) => {
    required(p.clienteId, { message: 'Elige el cliente' });
    required(p.planId, { message: 'Elige el plan' });
    required(p.routerId, { message: 'Elige el router' });
  });

  constructor() {
    effect(() => {
      const clienteId = this.clienteInicial();
      if (clienteId !== null) untracked(() => this.f.clienteId().value.set(clienteId));
    });
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.f, async () => {
      const { clienteId, planId, routerId } = this.model();
      if (clienteId === null || planId === null || routerId === null) return undefined;
      const nombre = this.clientes.data()?.find((c) => c.id === clienteId)?.nombre;
      const ok = await this.confirm.ask({
        title: `¿Preparar la cuenta PPPoE de «${nombre ?? 'este cliente'}»?`,
        description: 'Se genera su usuario y contraseña. El servicio no se activa todavía.',
        confirmLabel: 'Preparar cuenta',
      });
      if (!ok) return undefined;
      let hecha;
      try {
        hecha = await this.prealta.mutateAsync({ clienteId, servicioInternetId: planId, mikrotikRouterId: routerId });
      } catch (error) {
        return serverFieldErrors(this.f, error, { servicioInternetId: 'planId', mikrotikRouterId: 'routerId' });
      }
      this.toast.success(hecha.creada ? `Cuenta ${hecha.usuario} preparada` : `El cliente ya tenía preparada la cuenta ${hecha.usuario}`);
      this.creada.emit(hecha.cuentaPppoeId);
      return undefined;
    });
  }
}
