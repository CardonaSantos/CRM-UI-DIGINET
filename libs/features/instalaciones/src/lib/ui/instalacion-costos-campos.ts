import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { type FieldTree, FormField } from '@angular/forms/signals';
import { AppField, AppGrid, AppMoneyInput, AppSpan, AppTextarea, formatMoney } from '@nova/app';
import type { InstalacionFormValue } from './instalacion-form';

/** Lo que cuesta hacerla y lo que se le cobra al cliente. Todo opcional. */
@Component({
  selector: 'nv-instalacion-costos-campos',
  imports: [AppGrid, AppSpan, AppField, AppMoneyInput, AppTextarea, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-grid [cols]="{ base: 1, sm: 2 }">
      <app-field label="Instalación" for="costo-instalacion" [field]="f().costoInstalacion">
        <app-money-input inputId="costo-instalacion" [formField]="f().costoInstalacion" />
      </app-field>
      <app-field label="Materiales" for="costo-materiales" [field]="f().costoMateriales">
        <app-money-input inputId="costo-materiales" [formField]="f().costoMateriales" />
      </app-field>
      <app-field label="Mano de obra" for="costo-mano" [field]="f().costoManoObra">
        <app-money-input inputId="costo-mano" [formField]="f().costoManoObra" />
      </app-field>
      <app-field label="Otros" for="costo-otros" [field]="f().costoOtros">
        <app-money-input inputId="costo-otros" [formField]="f().costoOtros" />
      </app-field>
      <app-field [appSpan]="{ sm: 2 }" label="Cobrado al cliente" for="costo-cobrado" [hint]="total()" [field]="f().montoCobrado">
        <app-money-input inputId="costo-cobrado" [formField]="f().montoCobrado" />
      </app-field>
      <app-field [appSpan]="{ sm: 2 }" label="Notas de cobro" for="costo-notas" [field]="f().notasCostos">
        <app-textarea inputId="costo-notas" [rows]="2" [formField]="f().notasCostos" />
      </app-field>
    </app-grid>
  `,
})
export class InstalacionCostosCampos {
  readonly f = input.required<FieldTree<InstalacionFormValue>>();

  protected readonly total = computed(() => {
    const v = this.f()().value();
    return `Costo total: ${formatMoney((v.costoInstalacion ?? 0) + (v.costoMateriales ?? 0) + (v.costoManoObra ?? 0) + (v.costoOtros ?? 0))}`;
  });
}
