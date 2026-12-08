import { ChangeDetectionStrategy, Component, computed, effect, inject, input, model, signal, untracked } from '@angular/core';
import { FormField, form, required, submit } from '@angular/forms/signals';
import { AppAlert, AppCombobox, AppConfirm, AppDrawer, AppField, AppFormActions, AppToast, serverFieldErrors } from '@nova/app';
import { injectHomologacionesOpciones } from '@nova/core/catalogs';
import { injectReintentarPrealta } from '../data-access/instalaciones.queries';

/** Vuelve a preparar la cuenta PPPoE de una instalación que se quedó sin ella. */
@Component({
  selector: 'nv-instalacion-prealta',
  imports: [AppDrawer, AppField, AppCombobox, AppAlert, AppFormActions, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-drawer #drawer title="Preparar cuenta PPPoE" side="right" size="form" [padded]="true" [unsaved]="f().dirty()" [(open)]="open">
      <form class="flex flex-col gap-4" novalidate (submit)="onSubmit($event)">
        <app-field label="Router" for="prealta-router" hint="Solo los que tienen perfil para el plan" [field]="f.routerId">
          <app-combobox inputId="prealta-router" placeholder="Elegir router" [options]="routers()" [loading]="homologaciones.isLoading()" [formField]="f.routerId" />
        </app-field>
        @if (homologaciones.isSuccess() && !routers().length) {
          <app-alert tone="warning">Ningún router tiene un perfil homologado para este plan. Homológalo antes de preparar la cuenta.</app-alert>
        }
        <app-form-actions submitLabel="Preparar cuenta" [loading]="reintentar.isPending()" (cancelled)="drawer.requestClose()" />
      </form>
    </app-drawer>
  `,
})
export class InstalacionPrealta {
  readonly open = model(false);
  readonly instalacionId = input.required<number>();
  readonly planId = input.required<number | undefined>();
  /** El acceso que se quedó sin cuenta. */
  readonly accesoId = input.required<number | undefined>();

  private readonly confirm = inject(AppConfirm);
  private readonly toast = inject(AppToast);
  protected readonly reintentar = injectReintentarPrealta();
  protected readonly homologaciones = injectHomologacionesOpciones();

  protected readonly routers = computed(() => {
    const plan = this.planId();
    return (this.homologaciones.data() ?? [])
      .filter((h) => h.servicioInternetId === plan)
      .map((h) => ({ value: h.mikrotikRouterId, label: `${h.mikrotikRouter.nombre} · perfil ${h.codigoPerfil}` }));
  });

  private readonly model = signal<{ routerId: number | null }>({ routerId: null });
  protected readonly f = form(this.model, (p) => {
    required(p.routerId, { message: 'Elige el router' });
  });

  constructor() {
    effect(() => {
      if (!this.open()) return;
      const opciones = this.routers();
      untracked(() => {
        if (!this.f().dirty()) this.f().reset({ routerId: opciones.length === 1 ? opciones[0].value : null });
      });
    });
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.f, async () => {
      const { routerId } = this.model();
      const id = this.instalacionId();
      const accesoId = this.accesoId();
      if (routerId === null || accesoId === undefined) return undefined;
      const ok = await this.confirm.ask({ title: `¿Preparar la cuenta PPPoE de la instalación #${id}?`, description: 'Se genera su usuario y contraseña. El servicio no se activa todavía.', confirmLabel: 'Preparar cuenta' });
      if (!ok) return undefined;
      try {
        const prealta = await this.reintentar.mutateAsync({ id, accesoId, routerId });
        this.toast.success(prealta.usuario ? `Cuenta ${prealta.usuario} preparada` : 'Cuenta preparada');
      } catch (error) {
        return serverFieldErrors(this.f, error, { mikrotikRouterId: 'routerId' });
      }
      this.f().reset({ routerId: null });
      this.open.set(false);
      return undefined;
    });
  }
}
