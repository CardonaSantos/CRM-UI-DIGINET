import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { type FieldTree, FormField } from '@angular/forms/signals';
import { AppCombobox, AppField, AppGrid, AppInput, AppSpan } from '@nova/app';
import { injectDepartamentos, injectMunicipios, injectSectoresOpciones } from '@nova/core/catalogs';
import type { ClienteFormValue } from './cliente-form';

/** Dónde vive el cliente. Al cambiar el departamento se limpia el municipio, y al cambiar éste, el sector. */
@Component({
  selector: 'nv-cliente-ubicacion-campos',
  imports: [AppGrid, AppSpan, AppField, AppInput, AppCombobox, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-grid [cols]="{ base: 1, md: 2 }">
      <app-field label="Departamento" for="cliente-departamento" [field]="f().departamentoId">
        <app-combobox
          inputId="cliente-departamento"
          placeholder="Elegir departamento"
          [options]="departamentoOptions()"
          [loading]="departamentos.isLoading()"
          [formField]="f().departamentoId"
          (valueChange)="limpiar(['municipioId', 'sectorId'])"
        />
      </app-field>
      <app-field label="Municipio" for="cliente-municipio" [field]="f().municipioId">
        <app-combobox
          inputId="cliente-municipio"
          placeholder="Elegir municipio"
          [options]="municipioOptions()"
          [loading]="municipios.isLoading()"
          [formField]="f().municipioId"
          (valueChange)="limpiar(['sectorId'])"
        />
      </app-field>
      <app-field label="Sector" for="cliente-sector" hint="Opcional" [field]="f().sectorId">
        <app-combobox
          inputId="cliente-sector"
          placeholder="Sin sector"
          [options]="sectorOptions()"
          [loading]="sectores.isLoading()"
          [formField]="f().sectorId"
        />
      </app-field>
      <app-field label="Dirección" for="cliente-direccion" [field]="f().direccion">
        <app-input inputId="cliente-direccion" [formField]="f().direccion" />
      </app-field>
      <app-field
        [appSpan]="{ md: 2 }"
        label="Coordenadas"
        for="cliente-coordenadas"
        hint="Opcional. Pega lo que copias de Google Maps: 14.634915, -90.506882"
        [field]="f().coordenadas"
      >
        <app-input inputId="cliente-coordenadas" [formField]="f().coordenadas" />
      </app-field>
    </app-grid>
  `,
})
export class ClienteUbicacionCampos {
  readonly f = input.required<FieldTree<ClienteFormValue>>();

  protected readonly departamentos = injectDepartamentos();
  protected readonly municipios = injectMunicipios(() => this.f().departamentoId().value());
  protected readonly sectores = injectSectoresOpciones(() => this.f().municipioId().value());

  protected readonly departamentoOptions = computed(() => (this.departamentos.data() ?? []).map((d) => ({ value: d.id, label: d.nombre })));
  protected readonly municipioOptions = computed(() => (this.municipios.data() ?? []).map((m) => ({ value: m.id, label: m.nombre })));
  protected readonly sectorOptions = computed(() => (this.sectores.data() ?? []).map((s) => ({ value: s.id, label: s.nombre })));

  /** Solo cuando el usuario elige: cargar al cliente para editarlo no pasa por aquí. */
  protected limpiar(campos: readonly ('municipioId' | 'sectorId')[]): void {
    for (const campo of campos) this.f()[campo]().value.set(null);
  }
}
