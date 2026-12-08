import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { injectDepartamentos, injectMunicipios } from '@nova/core/catalogs';
import { AppCombobox } from '@nova/app';

export interface SectorUbicacionFiltro {
  departamentoId: number | null;
  municipioId: number | null;
}

const aOpciones = (lista: readonly { id: number; nombre: string }[] | undefined) =>
  (lista ?? []).map((x) => ({ value: x.id, label: x.nombre }));

/** Departamento y, dentro de él, municipio. */
@Component({
  selector: 'nv-sectores-filtros',
  imports: [AppCombobox],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-3 md:flex-row' },
  template: `
    <app-combobox
      class="md:w-52"
      inputId="filtro-departamento"
      placeholder="Departamento"
      [options]="departamentoOptions()"
      [loading]="departamentos.isLoading()"
      [value]="departamentoId()"
      (valueChange)="changed.emit({ departamentoId: $event, municipioId: null })"
    />
    <app-combobox
      class="md:w-52"
      inputId="filtro-municipio"
      placeholder="Municipio"
      [disabled]="departamentoId() === null"
      [options]="municipioOptions()"
      [loading]="municipios.isLoading()"
      [value]="municipioId()"
      (valueChange)="changed.emit({ departamentoId: departamentoId(), municipioId: $event })"
    />
  `,
})
export class SectorFiltros {
  readonly departamentoId = input.required<number | null>();
  readonly municipioId = input.required<number | null>();
  readonly changed = output<SectorUbicacionFiltro>();

  protected readonly departamentos = injectDepartamentos();
  protected readonly municipios = injectMunicipios(() => this.departamentoId());
  protected readonly departamentoOptions = computed(() => aOpciones(this.departamentos.data()));
  protected readonly municipioOptions = computed(() => aOpciones(this.municipios.data()));
}
