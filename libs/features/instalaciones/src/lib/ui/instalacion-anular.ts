import { ChangeDetectionStrategy, Component, effect, inject, input, model, signal, untracked } from '@angular/core';
import { FormField, form, maxLength, minLength, required, submit } from '@angular/forms/signals';
import { AppDialog, AppField, AppFormActions, AppInput, AppTextarea, AppToast, serverFieldErrors } from '@nova/app';
import { injectAnular } from '../data-access/instalaciones.queries';
import { avisarDescarte } from './aviso-descarte';

const VACIO = { motivo: '', contrasenaActual: '' };

/** Motivo y contraseña para deshacer una instalación completada, en un solo paso. */
@Component({
  selector: 'nv-instalacion-anular',
  imports: [AppDialog, AppField, AppInput, AppTextarea, AppFormActions, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-dialog #dialog title="Anular instalación" [description]="'La instalación de ' + cliente() + ' pasa a cancelada y deja de contar como completada.'" [unsaved]="f().dirty()" [(open)]="open">
      <form class="flex flex-col gap-4" novalidate (submit)="onSubmit($event)">
        <app-field label="Motivo" for="anular-motivo" [field]="f.motivo">
          <app-textarea inputId="anular-motivo" [formField]="f.motivo" />
        </app-field>
        <app-field label="Tu contraseña" for="anular-contrasena" [field]="f.contrasenaActual">
          <app-input inputId="anular-contrasena" type="password" autocomplete="current-password" [formField]="f.contrasenaActual" />
        </app-field>
        <app-form-actions submitLabel="Anular instalación" [loading]="anular.isPending()" (cancelled)="dialog.requestClose()" />
      </form>
    </app-dialog>
  `,
})
export class InstalacionAnular {
  private readonly toast = inject(AppToast);
  protected readonly anular = injectAnular();

  readonly open = model(false);
  readonly instalacionId = input.required<number>();
  readonly cliente = input.required<string>();

  private readonly model = signal(VACIO);
  protected readonly f = form(this.model, (p) => {
    required(p.motivo, { message: 'Escribe el motivo' });
    minLength(p.motivo, 5, { message: 'Al menos 5 caracteres' });
    maxLength(p.motivo, 500);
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
      try {
        const resultado = await this.anular.mutateAsync({ id: this.instalacionId(), ...this.model() });
        avisarDescarte(this.toast, 'Instalación anulada', resultado);
      } catch (error) {
        return serverFieldErrors(this.f, error);
      }
      this.open.set(false);
      return undefined;
    });
  }
}
