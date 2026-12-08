import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormField } from '@angular/forms/signals';
import {
  AppField,
  AppGrid,
  AppInput,
  AppNumberInput,
  AppSection,
  AppTextarea,
} from '@nova/app';
import type { routerForm } from './router-form';

@Component({
  selector: 'nv-router-campos',
  imports: [
    AppSection,
    AppGrid,
    AppField,
    AppInput,
    AppNumberInput,
    AppTextarea,
    FormField,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-4' },
  template: `
    <app-section title="Equipo">
      <app-field label="Nombre" for="router-nombre" [field]="f().nombre">
        <app-input
          inputId="router-nombre"
          autocomplete="off"
          [formField]="f().nombre"
        />
      </app-field>
      <app-field
        label="Descripción"
        for="router-descripcion"
        hint="Opcional"
        [field]="f().descripcion"
      >
        <app-textarea
          inputId="router-descripcion"
          [rows]="2"
          [formField]="f().descripcion"
        />
      </app-field>
    </app-section>
    <app-section title="Conexión SSH">
      <app-grid [cols]="{ base: 1, sm: 2 }">
        <app-field
          label="Host"
          for="router-host"
          hint="IP o nombre del equipo"
          [field]="f().host"
        >
          <app-input
            inputId="router-host"
            autocomplete="off"
            [formField]="f().host"
          />
        </app-field>
        <app-field label="Puerto" for="router-puerto" [field]="f().sshPort">
          <app-number-input inputId="router-puerto" [formField]="f().sshPort" />
        </app-field>
        <app-field
          label="Usuario del router"
          for="router-usuario"
          [field]="f().usuario"
        >
          <app-input
            inputId="router-usuario"
            autocomplete="off"
            [formField]="f().usuario"
          />
        </app-field>
        <app-field
          label="Contraseña del router"
          for="router-clave"
          [hint]="ayudaClave()"
          [field]="f().password"
        >
          <app-input
            inputId="router-clave"
            type="password"
            autocomplete="new-password"
            [formField]="f().password"
          />
        </app-field>
      </app-grid>
    </app-section>
  `,
})
export class RouterCampos {
  readonly f = input.required<ReturnType<typeof routerForm>>();
  readonly ayudaClave = input<string>();
}
