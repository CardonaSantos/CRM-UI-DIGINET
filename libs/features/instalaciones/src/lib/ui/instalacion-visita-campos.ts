import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { type FieldTree, FormField } from '@angular/forms/signals';
import { AppDatetimePicker, AppField, AppGrid, AppInput, AppSpan, AppTextarea } from '@nova/app';
import type { InstalacionFormValue } from './instalacion-form';

/** Cuándo, dónde y qué hay que hacer: solo lo esencial. La fecha se pide al crear; después se reprograma. */
@Component({
  selector: 'nv-instalacion-visita-campos',
  imports: [AppGrid, AppSpan, AppField, AppDatetimePicker, AppInput, AppTextarea, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-grid [cols]="{ base: 1, md: 2 }">
      @if (conFecha()) {
        <app-field [appSpan]="{ md: 2 }" label="Día y hora de la visita" for="instalacion-fecha" [field]="f().fecha">
          <app-datetime-picker inputId="instalacion-fecha" [formField]="f().fecha" />
        </app-field>
      }
      <app-field label="Dirección de instalación" for="instalacion-direccion" [field]="f().direccion">
        <app-input inputId="instalacion-direccion" placeholder="Solo si no es la del cliente" [formField]="f().direccion" />
      </app-field>
      <app-field label="Coordenadas" for="instalacion-coordenadas" [field]="f().coordenadas">
        <app-input inputId="instalacion-coordenadas" placeholder="Pega las de Google Maps" [formField]="f().coordenadas" />
      </app-field>
      <app-field [appSpan]="{ md: 2 }" label="Descripción del trabajo" for="instalacion-descripcion" [field]="f().descripcion">
        <app-textarea inputId="instalacion-descripcion" [rows]="3" [formField]="f().descripcion" />
      </app-field>
    </app-grid>
  `,
})
export class InstalacionVisitaCampos {
  readonly f = input.required<FieldTree<InstalacionFormValue>>();
  readonly conFecha = input(false);
}
