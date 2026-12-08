import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { type FieldTree, FormField } from '@angular/forms/signals';
import { AppCheckbox, AppDatetimePicker, AppField, AppGrid, AppSelect, AppSpan, AppTextarea } from '@nova/app';
import { MOTIVO_DESINSTALACION, MOTIVOS_DESINSTALACION, TIPO_DESINSTALACION, TIPOS_DESINSTALACION } from '../data-access/desinstalaciones.models';
import type { DesinstalacionFormValue } from './desinstalacion-form';

/** Qué retiro es y por qué. La fecha se pide al crear; después se reprograma. */
@Component({
  selector: 'nv-desinstalacion-retiro-campos',
  imports: [AppGrid, AppSpan, AppField, AppSelect, AppDatetimePicker, AppCheckbox, AppTextarea, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-grid [cols]="{ base: 1, md: 2 }">
      <app-field label="Tipo" for="desinstalacion-tipo" [field]="f().tipo">
        <app-select inputId="desinstalacion-tipo" [options]="tipos" [formField]="f().tipo" />
      </app-field>
      <app-field label="Motivo" for="desinstalacion-motivo" [field]="f().motivo">
        <app-select inputId="desinstalacion-motivo" placeholder="Elegir motivo" [options]="motivos" [formField]="f().motivo" />
      </app-field>
      @if (conFecha()) {
        <app-field [appSpan]="{ md: 2 }" label="Día y hora del retiro" for="desinstalacion-fecha" [field]="f().fecha">
          <app-datetime-picker inputId="desinstalacion-fecha" [formField]="f().fecha" />
        </app-field>
      }
      <app-checkbox [appSpan]="{ md: 2 }" label="Hay que retirar equipo" [formField]="f().retiraEquipo" />
      <app-field [appSpan]="{ md: 2 }" label="Observaciones" for="desinstalacion-observaciones" [field]="f().observaciones">
        <app-textarea inputId="desinstalacion-observaciones" [rows]="3" [formField]="f().observaciones" />
      </app-field>
    </app-grid>
  `,
})
export class DesinstalacionRetiroCampos {
  readonly f = input.required<FieldTree<DesinstalacionFormValue>>();
  readonly conFecha = input(false);

  protected readonly tipos = TIPOS_DESINSTALACION.map((value) => ({ value, label: TIPO_DESINSTALACION[value] }));
  protected readonly motivos = MOTIVOS_DESINSTALACION.map((value) => ({ value, label: MOTIVO_DESINSTALACION[value] }));
}
