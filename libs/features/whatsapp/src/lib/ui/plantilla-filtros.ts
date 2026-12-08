import {
  ChangeDetectionStrategy,
  Component,
  input,
  linkedSignal,
  output,
} from '@angular/core';
import { AppCombobox, AppSearchInput } from '@nova/app';
import {
  CATEGORIAS_PLANTILLA,
  CATEGORIA_PLANTILLA,
  ESTADOS_PLANTILLA,
  ESTADO_PLANTILLA,
  IDIOMAS_PLANTILLA,
  type PlantillasQuery,
} from '../data-access/whatsapp.models';

export type FiltrosPlantilla = Pick<
  PlantillasQuery,
  'name' | 'category' | 'status' | 'language'
>;

@Component({
  selector: 'nv-plantilla-filtros',
  imports: [AppSearchInput, AppCombobox],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'grid min-w-0 grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-4',
  },
  template: `
    <app-search-input
      class="min-w-0"
      placeholder="Buscar por nombre…"
      ariaLabel="Buscar por nombre"
      [value]="nombre()"
      (valueChange)="nombre.set($event)"
      (searched)="changed.emit({ name: $event || undefined })"
    />
    <app-combobox
      class="min-w-0"
      inputId="filtro-categoria"
      placeholder="Categoría"
      [options]="categorias"
      [value]="value().category ?? null"
      (valueChange)="changed.emit({ category: $event ?? undefined })"
    />
    <app-combobox
      class="min-w-0"
      inputId="filtro-estado"
      placeholder="Estado"
      [options]="estados"
      [value]="value().status ?? null"
      (valueChange)="changed.emit({ status: $event ?? undefined })"
    />
    <app-combobox
      class="min-w-0"
      inputId="filtro-idioma"
      placeholder="Idioma"
      [options]="idiomas"
      [value]="value().language ?? null"
      (valueChange)="changed.emit({ language: $event ?? undefined })"
    />
  `,
})
export class PlantillaFiltros {
  readonly value = input.required<FiltrosPlantilla>();
  readonly changed = output<FiltrosPlantilla>();

  protected readonly nombre = linkedSignal(() => this.value().name ?? '');
  protected readonly categorias = CATEGORIAS_PLANTILLA.map((value) => ({
    value,
    label: CATEGORIA_PLANTILLA[value],
  }));
  protected readonly estados = ESTADOS_PLANTILLA.map((value) => ({
    value,
    label: ESTADO_PLANTILLA[value].label,
  }));
  protected readonly idiomas = IDIOMAS_PLANTILLA;
}
