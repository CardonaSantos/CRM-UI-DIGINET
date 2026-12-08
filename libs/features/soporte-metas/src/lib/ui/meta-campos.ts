import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { type FieldTree, FormField } from '@angular/forms/signals';
import { AppDatePicker, AppField, AppGrid, AppInput, AppNumberInput } from '@nova/app';
import type { MetaValue } from './meta-form';

/** Lo que se puede escribir tanto al crear como al editar una meta. */
@Component({
  selector: 'nv-meta-campos',
  imports: [AppField, AppGrid, AppInput, AppNumberInput, AppDatePicker, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-4' },
  template: `
    @let form = f();
    <app-grid [cols]="{ base: 1, sm: 2 }">
      <app-field label="Primer día" for="meta-inicio" [field]="form.fechaInicio">
        <app-date-picker inputId="meta-inicio" [formField]="form.fechaInicio" />
      </app-field>
      <app-field label="Último día" for="meta-fin" hint="Incluido" [field]="form.fechaFin">
        <app-date-picker inputId="meta-fin" [formField]="form.fechaFin" />
      </app-field>
    </app-grid>
    <app-field label="Tickets a resolver" for="meta-objetivo" hint="Cuentan los que resuelva como principal o apoyo" [field]="form.objetivo">
      <app-number-input inputId="meta-objetivo" [formField]="form.objetivo" />
    </app-field>
    <app-field label="Nombre" for="meta-titulo" hint="Opcional. Ej.: Meta de diciembre" [field]="form.titulo">
      <app-input inputId="meta-titulo" [formField]="form.titulo" />
    </app-field>
  `,
})
export class MetaCampos {
  readonly f = input.required<FieldTree<MetaValue>>();
}
