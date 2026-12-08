import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { type FieldTree, FormField } from '@angular/forms/signals';
import { AppField, AppGrid, AppMoneyInput, formatMoney } from '@nova/app';
import type { DesinstalacionFormValue } from './desinstalacion-form';

/** Lo que cuesta el retiro. */
@Component({
  selector: 'nv-desinstalacion-costos-campos',
  imports: [AppGrid, AppField, AppMoneyInput, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-grid [cols]="{ base: 1, sm: 2 }">
      <app-field label="Desinstalación" for="costo-desinstalacion" [field]="f().costoDesinstalacion">
        <app-money-input inputId="costo-desinstalacion" [formField]="f().costoDesinstalacion" />
      </app-field>
      <app-field label="Transporte" for="costo-transporte" [field]="f().costoTransporte">
        <app-money-input inputId="costo-transporte" [formField]="f().costoTransporte" />
      </app-field>
      <app-field label="Mano de obra" for="costo-mano" [field]="f().costoManoObra">
        <app-money-input inputId="costo-mano" [formField]="f().costoManoObra" />
      </app-field>
      <app-field label="Otros" for="costo-otros" [hint]="total()" [field]="f().costoOtros">
        <app-money-input inputId="costo-otros" [formField]="f().costoOtros" />
      </app-field>
    </app-grid>
  `,
})
export class DesinstalacionCostosCampos {
  readonly f = input.required<FieldTree<DesinstalacionFormValue>>();

  protected readonly total = computed(() => {
    const v = this.f()().value();
    return `Costo total: ${formatMoney((v.costoDesinstalacion ?? 0) + (v.costoTransporte ?? 0) + (v.costoManoObra ?? 0) + (v.costoOtros ?? 0))}`;
  });
}
