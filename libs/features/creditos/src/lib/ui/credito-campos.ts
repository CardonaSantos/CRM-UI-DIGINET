import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { type FieldTree, FormField } from '@angular/forms/signals';
import { AppCombobox, AppDatePicker, AppField, AppGrid, AppNumberInput, AppSelect, AppSpan, AppTextarea } from '@nova/app';
import { injectClientesOpciones } from '@nova/core/catalogs';
import { FRECUENCIA_PAGO, type FrecuenciaPago, INTERES_TIPO, type InteresTipo, ORIGEN_CREDITO, type OrigenCredito } from '../data-access/creditos.models';
import { type CreditoFormValor, PLAZO_MAXIMO } from './credito-form';

const opciones = <T extends string>(mapa: Record<T, string>) => (Object.keys(mapa) as T[]).map((value) => ({ value, label: mapa[value] }));

/** Cliente, montos y condiciones del crédito. El servidor calcula las cuotas. */
@Component({
  selector: 'nv-credito-campos',
  imports: [AppGrid, AppSpan, AppField, AppCombobox, AppNumberInput, AppDatePicker, AppSelect, AppTextarea, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-grid [cols]="{ base: 1, md: 2 }">
      <app-field [appSpan]="{ md: 2 }" label="Cliente" for="credito-cliente" [field]="f().clienteId">
        <app-combobox
          inputId="credito-cliente"
          placeholder="Buscar cliente por nombre…"
          [options]="clienteOptions()"
          [loading]="clientes.isLoading()"
          [limit]="50"
          [formField]="f().clienteId"
        />
      </app-field>
      <app-field label="Monto del crédito (Q)" for="credito-capital" [field]="f().montoCapital">
        <app-number-input inputId="credito-capital" [decimals]="2" [formField]="f().montoCapital" />
      </app-field>
      <app-field label="Enganche (Q, opcional)" for="credito-enganche" hint="Lo que el cliente paga al inicio; se financia el resto." [field]="f().engancheMonto">
        <app-number-input inputId="credito-enganche" [decimals]="2" [formField]="f().engancheMonto" />
      </app-field>
      @if ((f().engancheMonto().value() ?? 0) > 0) {
        <app-field label="Fecha del enganche (opcional)" for="credito-enganche-fecha" [field]="f().engancheFecha">
          <app-date-picker inputId="credito-enganche-fecha" [formField]="f().engancheFecha" />
        </app-field>
      }
      <app-field label="Frecuencia de pago" for="credito-frecuencia" [field]="f().frecuencia">
        <app-select inputId="credito-frecuencia" [options]="frecuencias" [formField]="f().frecuencia" />
      </app-field>
      @if (f().frecuencia().value() !== 'CUSTOM') {
        <app-field label="Número de cuotas" for="credito-plazo" [hint]="'De 1 a ' + maximo" [field]="f().plazoCuotas">
          <app-number-input inputId="credito-plazo" [decimals]="0" [formField]="f().plazoCuotas" />
        </app-field>
      }
      <app-field label="Fecha de inicio" for="credito-inicio" hint="La primera cuota vence un periodo después." [field]="f().fechaInicio">
        <app-date-picker inputId="credito-inicio" [formField]="f().fechaInicio" />
      </app-field>
      <app-field label="Interés (% sobre lo financiado)" for="credito-interes" [field]="f().interesPorcentaje">
        <app-number-input inputId="credito-interes" [decimals]="2" [formField]="f().interesPorcentaje" />
      </app-field>
      <app-field label="Tipo de interés" for="credito-interes-tipo" [field]="f().interesTipo">
        <app-select inputId="credito-interes-tipo" [options]="tiposInteres" [formField]="f().interesTipo" />
      </app-field>
      <app-field label="Interés por mora (%)" for="credito-mora" [field]="f().interesMoraPorcentaje">
        <app-number-input inputId="credito-mora" [decimals]="2" [formField]="f().interesMoraPorcentaje" />
      </app-field>
      <app-field label="Origen (opcional)" for="credito-origen" [field]="f().origenCredito">
        <app-select inputId="credito-origen" placeholder="Sin indicar" [options]="origenes" [formField]="f().origenCredito" />
      </app-field>
      <app-field [appSpan]="{ md: 2 }" label="Observaciones (opcional)" for="credito-obs" [field]="f().observaciones">
        <app-textarea inputId="credito-obs" [formField]="f().observaciones" />
      </app-field>
    </app-grid>
  `,
})
export class CreditoCampos {
  readonly f = input.required<FieldTree<CreditoFormValor>>();

  protected readonly maximo = PLAZO_MAXIMO;
  protected readonly clientes = injectClientesOpciones(() => true);
  protected readonly clienteOptions = computed(() => (this.clientes.data() ?? []).map((c) => ({ value: c.id, label: c.nombre })));
  protected readonly frecuencias = opciones<FrecuenciaPago>(FRECUENCIA_PAGO);
  protected readonly tiposInteres = opciones<InteresTipo>(INTERES_TIPO);
  protected readonly origenes = opciones<OrigenCredito>(ORIGEN_CREDITO);
}
