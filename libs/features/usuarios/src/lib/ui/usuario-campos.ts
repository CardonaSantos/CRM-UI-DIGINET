import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormField } from '@angular/forms/signals';
import { AppAlert, AppField, AppGrid, AppInput, AppSection, AppSelect } from '@nova/app';
import { ROL_OPCIONES } from '../data-access/usuarios.models';
import type { usuarioForm } from './usuario-form';

/** Datos del usuario; en el alta, también su contraseña inicial. */
@Component({
  selector: 'nv-usuario-campos',
  imports: [AppSection, AppGrid, AppField, AppInput, AppSelect, AppAlert, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-section title="Cuenta">
      <app-field label="Nombre" for="usuario-nombre" [field]="f().nombre">
        <app-input inputId="usuario-nombre" autocomplete="off" [formField]="f().nombre" />
      </app-field>
      <app-grid [cols]="{ base: 1, sm: 2 }">
        <app-field label="Correo" for="usuario-correo" [field]="f().correo">
          <app-input inputId="usuario-correo" type="email" autocomplete="off" [formField]="f().correo" />
        </app-field>
        <app-field label="Teléfono (opcional)" for="usuario-telefono" [field]="f().telefono">
          <app-input inputId="usuario-telefono" type="tel" autocomplete="off" [formField]="f().telefono" />
        </app-field>
      </app-grid>
      <app-field label="Rol" for="usuario-rol" [field]="f().rol">
        <app-select inputId="usuario-rol" [options]="roles" [formField]="f().rol" />
      </app-field>
      @if (propio()) {
        <app-alert tone="info">Tu propio rol no se puede cambiar: lo hace otro super administrador.</app-alert>
      }
      @if (!editando()) {
        <app-field
          label="Contraseña inicial"
          for="usuario-contrasena"
          hint="Mínimo 8 caracteres. La persona puede cambiarla desde su perfil."
          [field]="f().contrasena"
        >
          <app-input inputId="usuario-contrasena" type="password" autocomplete="new-password" [formField]="f().contrasena" />
        </app-field>
      }
    </app-section>
  `,
})
export class UsuarioCampos {
  readonly f = input.required<ReturnType<typeof usuarioForm>['f']>();
  readonly editando = input(false);
  /** Es el usuario en sesión. */
  readonly propio = input(false);

  protected readonly roles = ROL_OPCIONES;
}
