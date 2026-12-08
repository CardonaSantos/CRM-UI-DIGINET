import { ChangeDetectionStrategy, Component, effect, inject, model, signal, untracked } from '@angular/core';
import { FormField, form, maxLength, required, submit } from '@angular/forms/signals';
import { AppAlert, AppDialog, AppField, AppFormActions, AppInput, AppTextarea, AppToast, serverFieldErrors } from '@nova/app';
import type { BajaPorAprobar } from '../data-access/autorizaciones.models';
import { injectAprobar } from '../data-access/desinstalaciones.queries';
import { consecuencia, sigueAbierto } from './autorizacion-datos';

const VACIO = { contrasenaActual: '', comentario: '' };

/** Aprueba la baja: corta el servicio en el router. Contraseña y comentario en un solo paso. */
@Component({
  selector: 'nv-desinstalacion-aprobar',
  imports: [AppDialog, AppAlert, AppField, AppInput, AppTextarea, AppFormActions, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-dialog #dialog title="Aprobar la baja" [unsaved]="f().dirty()" [open]="!!baja()" (openChange)="$event || baja.set(null)">
      @if (baja(); as b) {
        <form class="flex flex-col gap-4" novalidate (submit)="onSubmit($event)">
          <app-alert tone="danger">{{ aviso(b) }}</app-alert>
          <app-field label="Tu contraseña" for="aprobar-contrasena" [field]="f.contrasenaActual">
            <app-input inputId="aprobar-contrasena" type="password" autocomplete="current-password" [formField]="f.contrasenaActual" />
          </app-field>
          <app-field label="Comentario" for="aprobar-comentario" hint="Opcional" [field]="f.comentario">
            <app-textarea inputId="aprobar-comentario" [rows]="2" [formField]="f.comentario" />
          </app-field>
          <app-form-actions tone="danger" submitLabel="Aprobar y cortar el servicio" [loading]="aprobar.isPending()" (cancelled)="dialog.requestClose()" />
        </form>
      }
    </app-dialog>
  `,
})
export class DesinstalacionAprobar {
  private readonly toast = inject(AppToast);
  protected readonly aprobar = injectAprobar();

  /** La baja que se está por aprobar; `null` cierra el diálogo. */
  readonly baja = model<BajaPorAprobar | null>(null);
  protected readonly aviso = consecuencia;

  private readonly model = signal(VACIO);
  protected readonly f = form(this.model, (p) => {
    required(p.contrasenaActual, { message: 'Ingresa tu contraseña' });
    maxLength(p.comentario, 500, { message: 'Máximo 500 caracteres' });
  });

  constructor() {
    // Cada apertura empieza vacía: la contraseña no se queda en memoria.
    effect(() => {
      this.baja();
      untracked(() => this.f().reset(VACIO));
    });
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.f, async () => {
      const baja = this.baja();
      if (!baja) return undefined;
      const { contrasenaActual, comentario } = this.model();
      try {
        await this.aprobar.mutateAsync({ id: baja.autorizacionId, aprobacion: { contrasenaActual, comentarioAutorizador: comentario.trim() || undefined } });
      } catch (error) {
        // Si no fue la contraseña, la baja pudo quedar a medias: se cierra para ver en qué estado está.
        if (!sigueAbierto(error)) this.baja.set(null);
        return serverFieldErrors(this.f, error, { comentarioAutorizador: 'comentario' });
      }
      this.baja.set(null);
      this.toast.success('Baja aprobada: el servicio quedó cortado');
      return undefined;
    });
  }
}
