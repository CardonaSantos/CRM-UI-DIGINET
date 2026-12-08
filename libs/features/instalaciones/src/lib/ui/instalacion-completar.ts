import { ChangeDetectionStrategy, Component, effect, inject, input, model, signal, untracked } from '@angular/core';
import { FormField, form, maxLength, submit } from '@angular/forms/signals';
import { AppAlert, AppConfirm, AppDrawer, AppField, AppFormActions, AppTextarea, AppToast, serverFieldErrors } from '@nova/app';
import { injectCompletar } from '../data-access/instalaciones.queries';

const VACIO = { resultado: '', observaciones: '' };

/** Cierra el trabajo. No toca el router: activar el servicio es aparte. */
@Component({
  selector: 'nv-instalacion-completar',
  imports: [AppDrawer, AppAlert, AppField, AppTextarea, AppFormActions, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-drawer #drawer title="Completar instalación" side="right" size="form" [padded]="true" [unsaved]="f().dirty()" [(open)]="open">
      <form class="flex flex-col gap-4" novalidate (submit)="onSubmit($event)">
        @if (sinActivar()) {
          <app-alert tone="warning">El servicio todavía no se ha activado: completar no lo activa.</app-alert>
        }
        <app-field label="Resultado" for="completar-resultado" hint="Opcional" [field]="f.resultado">
          <app-textarea inputId="completar-resultado" [rows]="4" [formField]="f.resultado" />
        </app-field>
        <app-field label="Observaciones" for="completar-observaciones" hint="Opcional" [field]="f.observaciones">
          <app-textarea inputId="completar-observaciones" [rows]="3" [formField]="f.observaciones" />
        </app-field>
        <app-form-actions submitLabel="Completar instalación" [loading]="completar.isPending()" (cancelled)="drawer.requestClose()" />
      </form>
    </app-drawer>
  `,
})
export class InstalacionCompletar {
  readonly open = model(false);
  readonly instalacionId = input.required<number>();
  readonly sinActivar = input(false);

  private readonly confirm = inject(AppConfirm);
  private readonly toast = inject(AppToast);
  protected readonly completar = injectCompletar();

  private readonly model = signal(VACIO);
  protected readonly f = form(this.model, (p) => {
    maxLength(p.resultado, 1000, { message: 'Máximo 1000 caracteres' });
    maxLength(p.observaciones, 2000, { message: 'Máximo 2000 caracteres' });
  });

  constructor() {
    effect(() => {
      if (this.open()) untracked(() => this.f().reset(VACIO));
    });
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.f, async () => {
      const confirmado = await this.confirm.ask({ title: `¿Completar la instalación #${this.instalacionId()}?`, description: 'Quedará cerrada y ya no se podrá editar.', confirmLabel: 'Completar instalación' });
      if (!confirmado) return undefined;
      const resultado = this.model().resultado.trim();
      const observaciones = this.model().observaciones.trim();
      try {
        await this.completar.mutateAsync({ id: this.instalacionId(), body: { ...(resultado && { resultado }), ...(observaciones && { observaciones }) } });
      } catch (error) {
        return serverFieldErrors(this.f, error);
      }
      this.f().reset(VACIO);
      this.open.set(false);
      this.toast.success('Instalación completada');
      return undefined;
    });
  }
}
