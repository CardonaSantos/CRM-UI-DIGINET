import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { type FieldTree, FormField } from '@angular/forms/signals';
import { AppField, AppGrid, AppInput, AppSpan, AppTextarea } from '@nova/app';
import type { ClienteFormValue } from './cliente-form';

/** Quién es el cliente y a quién llamar si no contesta (la referencia vive en el cliente). */
@Component({
  selector: 'nv-cliente-datos-campos',
  imports: [AppGrid, AppSpan, AppField, AppInput, AppTextarea, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-grid [cols]="{ base: 1, md: 2 }">
      <app-field label="Nombres" for="cliente-nombre" [field]="f().nombre">
        <app-input inputId="cliente-nombre" [formField]="f().nombre" />
      </app-field>
      <app-field label="Apellidos" for="cliente-apellidos" [field]="f().apellidos">
        <app-input inputId="cliente-apellidos" [formField]="f().apellidos" />
      </app-field>
      <app-field label="DPI" for="cliente-dpi" [field]="f().dpi">
        <app-input inputId="cliente-dpi" [formField]="f().dpi" />
      </app-field>
      <app-field label="Teléfono principal" for="cliente-telefono" [field]="f().telefono">
        <app-input inputId="cliente-telefono" type="tel" [formField]="f().telefono" />
      </app-field>
      <app-field label="Referencia: nombre" for="cliente-ref-nombre" hint="Alguien que sepa dar razón del cliente" [field]="f().contactoReferenciaNombre">
        <app-input inputId="cliente-ref-nombre" [formField]="f().contactoReferenciaNombre" />
      </app-field>
      <app-field label="Referencia: teléfono" for="cliente-ref-telefono" [field]="f().contactoReferenciaTelefono">
        <app-input inputId="cliente-ref-telefono" type="tel" [formField]="f().contactoReferenciaTelefono" />
      </app-field>
      <app-field [appSpan]="{ md: 2 }" label="Observaciones" for="cliente-observaciones" hint="Opcional" [field]="f().observaciones">
        <app-textarea inputId="cliente-observaciones" [formField]="f().observaciones" />
      </app-field>
    </app-grid>
  `,
})
export class ClienteDatosCampos {
  readonly f = input.required<FieldTree<ClienteFormValue>>();
}
