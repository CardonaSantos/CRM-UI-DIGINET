import { ChangeDetectionStrategy, Component, effect, inject, input, signal, untracked, viewChild } from '@angular/core';
import { FormField, email, form, required, submit } from '@angular/forms/signals';
import { AppDialog, AppField, AppFormActions, AppInput, AppToast, serverFieldErrors } from '@nova/app';
import { toApiError } from '@nova/shared/util';
import { USUARIO_DESAPARECIDO } from '../data-access/usuarios.models';
import {
  injectCambiarContrasenaUsuario,
  injectRestaurarUsuario,
} from '../data-access/usuarios.queries';
import { ContrasenaForm } from './contrasena-form';
import type { UsuarioAcciones } from './usuario-acciones';

/**
 * Los dos diálogos de las acciones sobre un usuario ajeno: contraseña nueva y correo
 * nuevo al restaurar. Se abren con las señales de `injectUsuarioAcciones()`.
 */
@Component({
  selector: 'nv-usuario-dialogos',
  imports: [AppDialog, AppField, AppInput, AppFormActions, FormField, ContrasenaForm],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-dialog
      title="Cambiar contraseña"
      [description]="descripcion()"
      [unsaved]="formContrasena()?.dirty() ?? false"
      [open]="!!acciones().cambiandoContrasena()"
      (openChange)="!$event && acciones().cambiandoContrasena.set(null)"
    >
      <nv-contrasena-form
        prefix="admin-contrasena"
        actualLabel="Tu contraseña (la de quien hace el cambio)"
        submitLabel="Cambiar contraseña"
        [cancelable]="true"
        [guardar]="cambiarContrasena"
        (guardada)="acciones().cambiandoContrasena.set(null)"
        (cancelled)="acciones().cambiandoContrasena.set(null)"
      />
    </app-dialog>

    <app-dialog
      title="Elige un correo nuevo"
      description="El correo que tenía ya lo usa otra cuenta. Con el nuevo se restaura, desactivado."
      [unsaved]="formCorreo().dirty()"
      [open]="!!acciones().restaurando()"
      (openChange)="!$event && acciones().restaurando.set(null)"
    >
      <form class="flex flex-col gap-4" novalidate (submit)="restaurarConCorreo($event)">
        <app-field label="Correo nuevo" for="restaurar-correo" [field]="formCorreo.correo">
          <app-input inputId="restaurar-correo" type="email" autocomplete="off" [formField]="formCorreo.correo" />
        </app-field>
        <app-form-actions submitLabel="Restaurar" [loading]="restaurar.isPending()" (cancelled)="acciones().restaurando.set(null)" />
      </form>
    </app-dialog>
  `,
})
export class UsuarioDialogos {
  readonly acciones = input.required<UsuarioAcciones>();

  private readonly toast = inject(AppToast);
  private readonly cambiar = injectCambiarContrasenaUsuario();
  protected readonly restaurar = injectRestaurarUsuario();
  protected readonly formContrasena = viewChild(ContrasenaForm);

  protected readonly descripcion = () => {
    const usuario = this.acciones().cambiandoContrasena();
    return usuario
      ? `Se le pone una contraseña nueva a ${usuario.nombre} y se cierran todas sus sesiones.`
      : '';
  };

  /** Quien cambia la contraseña confirma con la suya, no con la del afectado. */
  protected readonly cambiarContrasena = async (body: { contrasenaActual: string; contrasenaNueva: string }) => {
    const usuario = this.acciones().cambiandoContrasena();
    if (!usuario) return;
    try {
      const { sesionesCerradas } = await this.cambiar.mutateAsync({ id: usuario.id, body });
      this.toast.success(
        sesionesCerradas
          ? `Contraseña cambiada; se cerraron ${sesionesCerradas} sesión(es) de ${usuario.nombre}`
          : 'Contraseña cambiada',
      );
    } catch (error) {
      // Si el usuario ya no existe, no tiene caso seguir en el diálogo.
      if (USUARIO_DESAPARECIDO.includes(toApiError(error).codigo)) this.acciones().cambiandoContrasena.set(null);
      throw error;
    }
  };

  private readonly correo = signal({ correo: '' });
  protected readonly formCorreo = form(this.correo, (p) => {
    required(p.correo, { message: 'El correo es obligatorio' });
    email(p.correo, { message: 'Correo no válido' });
  });

  constructor() {
    // Cada apertura empieza vacía.
    effect(() => {
      this.acciones().restaurando();
      untracked(() => this.formCorreo().reset({ correo: '' }));
    });
  }

  protected restaurarConCorreo(event: Event): void {
    event.preventDefault();
    void submit(this.formCorreo, async () => {
      const usuario = this.acciones().restaurando();
      if (!usuario) return undefined;
      try {
        await this.restaurar.mutateAsync({ id: usuario.id, correo: this.correo().correo.trim() });
      } catch (error) {
        return serverFieldErrors(this.formCorreo, error);
      }
      this.toast.success(`${usuario.nombre} fue restaurado, desactivado`);
      this.acciones().restaurando.set(null);
      return undefined;
    });
  }
}
