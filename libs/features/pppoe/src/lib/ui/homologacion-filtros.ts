import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { AppCombobox } from '@nova/app';
import { injectPlanesOpciones, injectRoutersOpciones } from '@nova/core/catalogs';
import type { HomologacionesFiltros } from '../data-access/homologaciones.models';

const ESTADOS = [
  { value: true, label: 'Activas' },
  { value: false, label: 'Inactivas' },
];

@Component({
  selector: 'nv-homologacion-filtros',
  imports: [AppCombobox],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'grid min-w-0 grid-cols-1 gap-2 md:grid-cols-3' },
  template: `
    <app-combobox class="min-w-0" inputId="filtro-router" placeholder="Router" [options]="routerOpciones()" [loading]="routers.isLoading()" [value]="value().mikrotikRouterId ?? null" (valueChange)="changed.emit({ mikrotikRouterId: $event })" />
    <app-combobox class="min-w-0" inputId="filtro-plan" placeholder="Plan de internet" [options]="planOpciones()" [loading]="planes.isLoading()" [value]="value().servicioInternetId ?? null" (valueChange)="changed.emit({ servicioInternetId: $event })" />
    <app-combobox class="min-w-0" inputId="filtro-estado" placeholder="Activas e inactivas" [options]="estados" [value]="value().activo ?? null" (valueChange)="changed.emit({ activo: $event })" />
  `,
})
export class HomologacionFiltros {
  readonly value = input.required<HomologacionesFiltros>();
  readonly changed = output<HomologacionesFiltros>();

  protected readonly estados = ESTADOS;
  protected readonly routers = injectRoutersOpciones();
  protected readonly planes = injectPlanesOpciones();
  protected readonly routerOpciones = computed(() => (this.routers.data() ?? []).map((r) => ({ value: r.id, label: r.nombre })));
  protected readonly planOpciones = computed(() => (this.planes.data() ?? []).map((p) => ({ value: p.id, label: p.nombre })));
}
