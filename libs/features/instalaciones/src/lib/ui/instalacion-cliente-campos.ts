import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { type FieldTree, FormField } from '@angular/forms/signals';
import { AppCombobox, AppField, AppGrid, AppSelect, AppSpan, formatMoney } from '@nova/app';
import { injectClientesOpciones, injectPlanesOpciones, injectUsuariosOpciones } from '@nova/core/catalogs';
import { TIPO_INSTALACION, TIPOS_INSTALACION } from '../data-access/instalaciones.models';
import type { InstalacionFormValue } from './instalacion-form';

/** Para quién es y qué se instala. */
@Component({
  selector: 'nv-instalacion-cliente-campos',
  imports: [AppGrid, AppSpan, AppField, AppCombobox, AppSelect, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-grid [cols]="{ base: 1, md: 2 }">
      <app-field [appSpan]="{ md: 2 }" label="Cliente" for="instalacion-cliente" [field]="f().clienteId">
        <app-combobox
          inputId="instalacion-cliente"
          placeholder="Buscar cliente por nombre…"
          [options]="clienteOptions()"
          [loading]="clientes.isLoading()"
          [limit]="50"
          [formField]="f().clienteId"
          (valueChange)="f().accesoId().value.set(null)"
        />
      </app-field>
      <app-field label="Tipo de trabajo" for="instalacion-tipo" [field]="f().tipo">
        <app-select inputId="instalacion-tipo" [options]="tipos" [formField]="f().tipo" />
      </app-field>
      <app-field label="Plan de internet" for="instalacion-plan" [field]="f().servicioInternetId">
        <app-combobox inputId="instalacion-plan" placeholder="Elegir plan" [options]="planOptions()" [loading]="planes.isLoading()" [formField]="f().servicioInternetId" />
      </app-field>
      <app-field label="Asesor" for="instalacion-asesor" [field]="f().asesorId">
        <app-combobox inputId="instalacion-asesor" placeholder="Sin asesor" [options]="asesorOptions()" [loading]="usuarios.isLoading()" [formField]="f().asesorId" />
      </app-field>
    </app-grid>
  `,
})
export class InstalacionClienteCampos {
  readonly f = input.required<FieldTree<InstalacionFormValue>>();

  protected readonly clientes = injectClientesOpciones(() => true);
  protected readonly planes = injectPlanesOpciones();
  protected readonly usuarios = injectUsuariosOpciones();

  protected readonly tipos = TIPOS_INSTALACION.map((value) => ({ value, label: TIPO_INSTALACION[value] }));
  protected readonly clienteOptions = computed(() => (this.clientes.data() ?? []).map((c) => ({ value: c.id, label: c.nombre })));
  protected readonly planOptions = computed(() =>
    (this.planes.data() ?? [])
      .filter((p) => p.estado === 'ACTIVO')
      .map((p) => ({ value: p.id, label: [p.nombre, p.velocidad, formatMoney(p.precio)].filter(Boolean).join(' · ') })),
  );
  protected readonly asesorOptions = computed(() => (this.usuarios.data() ?? []).map((u) => ({ value: u.id, label: u.nombre })));
}
