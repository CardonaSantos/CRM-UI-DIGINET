import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { FormField } from '@angular/forms/signals';
import { AppField, AppGrid, AppInput, AppNumberInput, AppSection, AppSwitch } from '@nova/app';
import { resumenCiclo, type zonaForm } from './zona-form';

/** Las dos secciones del formulario de una zona: ciclo de cobro y avisos. */
@Component({
  selector: 'nv-zona-campos',
  imports: [AppSection, AppGrid, AppField, AppInput, AppNumberInput, AppSwitch, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-4' },
  template: `
    <app-section title="Ciclo de cobro" description="Los días 29 a 31 cuentan como el último en los meses más cortos.">
      <app-field label="Nombre" for="zona-nombre" [field]="f().nombre">
        <app-input inputId="zona-nombre" [formField]="f().nombre" />
      </app-field>
      <app-grid [cols]="{ base: 1, sm: 2 }">
        <app-field label="Día de generación de factura" for="zona-generacion" [field]="f().diaGeneracionFactura">
          <app-number-input inputId="zona-generacion" [formField]="f().diaGeneracionFactura" />
        </app-field>
        <app-field label="Día de pago" for="zona-pago" [field]="f().diaPago">
          <app-number-input inputId="zona-pago" [formField]="f().diaPago" />
        </app-field>
        <app-field label="Día del primer recordatorio" for="zona-recordatorio1" [field]="f().diaRecordatorio">
          <app-number-input inputId="zona-recordatorio1" [formField]="f().diaRecordatorio" />
        </app-field>
        <app-field label="Día del segundo recordatorio" for="zona-recordatorio2" [field]="f().diaSegundoRecordatorio">
          <app-number-input inputId="zona-recordatorio2" [formField]="f().diaSegundoRecordatorio" />
        </app-field>
      </app-grid>
      @if (ciclo(); as texto) {
        <p class="text-muted-foreground text-sm" role="status">{{ texto }}</p>
      }
    </app-section>

    <app-section title="Avisos al cliente">
      <app-switch
        inputId="zona-avisos"
        label="Enviar avisos"
        description="Interruptor general: apagado, la zona no envía ninguno."
        [formField]="f().enviarRecordatorio"
      />
      <app-switch inputId="zona-aviso-generacion" label="Al generar la factura" [formField]="f().enviarRecordatorioGeneracion" />
      <app-switch inputId="zona-aviso-1" label="Primer recordatorio" [formField]="f().enviarRecordatorio1" />
      <app-switch inputId="zona-aviso-2" label="Segundo recordatorio" [formField]="f().enviarRecordatorio2" />
      <app-switch inputId="zona-aviso-pago" label="El día de pago" [formField]="f().enviarAvisoPago" />
    </app-section>
  `,
})
export class ZonaCampos {
  readonly f = input.required<ReturnType<typeof zonaForm>['f']>();

  protected readonly ciclo = computed(() =>
    resumenCiclo(this.f().diaGeneracionFactura().value(), this.f().diaPago().value()),
  );
}
