import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormField } from '@angular/forms/signals';
import { AppField, AppGrid, AppInput, AppKeyValue, AppSection, AppSwitch, AppTextarea } from '@nova/app';
import { ROL_USUARIO } from '../data-access/usuarios.models';
import type { MiPerfil } from '../data-access/usuarios.models';
import type { perfilForm } from './perfil-form';

/** Datos personales, correo y rol (solo lectura) y avisos de "Mi perfil". */
@Component({
  selector: 'nv-perfil-campos',
  imports: [AppSection, AppGrid, AppField, AppInput, AppTextarea, AppSwitch, AppKeyValue, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-4' },
  template: `
    <app-section title="Mis datos">
      <app-key-value
        [items]="[
          { label: 'Correo', value: perfil().correo },
          { label: 'Rol', value: rol[perfil().rol].label },
        ]"
      />
      <app-grid [cols]="{ base: 1, sm: 2 }">
        <app-field label="Nombre" for="perfil-nombre" [field]="f().nombre">
          <app-input inputId="perfil-nombre" autocomplete="name" [formField]="f().nombre" />
        </app-field>
        <app-field label="Teléfono (opcional)" for="perfil-telefono" [field]="f().telefono">
          <app-input inputId="perfil-telefono" type="tel" autocomplete="tel" [formField]="f().telefono" />
        </app-field>
      </app-grid>
      <app-field label="Biografía (opcional)" for="perfil-bio" [field]="f().bio">
        <app-textarea inputId="perfil-bio" [rows]="4" [formField]="f().bio" />
      </app-field>
      <p class="text-muted-foreground text-xs">El correo y el rol los cambia un super administrador.</p>
    </app-section>

    <app-section title="Avisos">
      <app-switch inputId="perfil-whatsapp" label="Avisos por WhatsApp" [formField]="f().notificarWhatsApp" />
      <app-switch inputId="perfil-push" label="Avisos en el teléfono (push)" [formField]="f().notificarPush" />
      <app-switch inputId="perfil-sonido" label="Sonido al recibir un aviso" [formField]="f().notificarSonido" />
    </app-section>
  `,
})
export class PerfilCampos {
  readonly f = input.required<ReturnType<typeof perfilForm>['f']>();
  readonly perfil = input.required<MiPerfil>();

  protected readonly rol = ROL_USUARIO;
}
