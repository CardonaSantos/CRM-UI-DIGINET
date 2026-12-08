import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormField } from '@angular/forms/signals';
import {
  AppButton,
  AppField,
  AppInput,
  AppSection,
  AppTextarea,
} from '@nova/app';
import { siguienteVariable } from './plantilla-datos';
import type { PlantillaForm } from './plantilla-form';

/** El mensaje, un ejemplo por variable y el pie. */
@Component({
  selector: 'nv-plantilla-cuerpo',
  imports: [AppSection, AppField, AppTextarea, AppInput, AppButton, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <app-section title="Mensaje">
      <app-field
        label="Texto"
        for="plantilla-cuerpo"
        hint="Una variable es un dato que cambia en cada envío, como el nombre"
        [field]="f().cuerpo"
      >
        <app-textarea
          #texto
          inputId="plantilla-cuerpo"
          [rows]="6"
          [formField]="f().cuerpo"
        />
      </app-field>
      <app-button
        class="self-start"
        variant="outline"
        size="sm"
        leftIcon="lucidePlus"
        (click)="texto.insert(siguiente())"
        >Agregar variable</app-button
      >
      @for (ejemplo of f().ejemplos; track $index) {
        <app-field
          [label]="'Ejemplo de ' + llave($index)"
          [for]="'plantilla-ejemplo-' + $index"
          [field]="ejemplo"
        >
          <app-input
            [inputId]="'plantilla-ejemplo-' + $index"
            [formField]="ejemplo"
          />
        </app-field>
      }
      <app-field label="Pie (opcional)" for="plantilla-pie" [field]="f().pie">
        <app-input inputId="plantilla-pie" [formField]="f().pie" />
      </app-field>
    </app-section>
  `,
})
export class PlantillaCuerpo {
  readonly f = input.required<PlantillaForm>();

  protected siguiente(): string {
    return siguienteVariable(this.f().cuerpo().value());
  }

  protected llave(indice: number): string {
    return `{{${indice + 1}}}`;
  }
}
