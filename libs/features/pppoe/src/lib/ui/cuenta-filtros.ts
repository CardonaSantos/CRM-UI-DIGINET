import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { AppCombobox } from '@nova/app';
import { ESTADO_PPPOE, injectPlanesOpciones, injectRoutersOpciones } from '@nova/core/catalogs';
import { type CuentasFiltros, ESTADOS_CUENTA, ORIGEN_CUENTA, ORIGENES_CUENTA } from '../data-access/cuentas.models';

@Component({
  selector: 'nv-cuenta-filtros',
  imports: [AppCombobox],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'grid min-w-0 grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-4' },
  template: `
    <app-combobox class="min-w-0" inputId="filtro-estado" placeholder="Estado" [options]="estados" [value]="value().estadoCuenta ?? null" (valueChange)="changed.emit({ estadoCuenta: $event })" />
    <app-combobox class="min-w-0" inputId="filtro-router" placeholder="Router" [options]="routerOpciones()" [loading]="routers.isLoading()" [value]="value().mikrotikRouterId ?? null" (valueChange)="changed.emit({ mikrotikRouterId: $event })" />
    <app-combobox class="min-w-0" inputId="filtro-plan" placeholder="Plan de internet" [options]="planOpciones()" [loading]="planes.isLoading()" [value]="value().servicioInternetId ?? null" (valueChange)="changed.emit({ servicioInternetId: $event })" />
    <app-combobox class="min-w-0" inputId="filtro-origen" placeholder="Origen" [options]="origenes" [value]="value().origen ?? null" (valueChange)="changed.emit({ origen: $event })" />
  `,
})
export class CuentaFiltros {
  readonly value = input.required<CuentasFiltros>();
  readonly changed = output<CuentasFiltros>();

  protected readonly estados = ESTADOS_CUENTA.map((value) => ({ value, label: ESTADO_PPPOE[value].label ?? value }));
  protected readonly origenes = ORIGENES_CUENTA.map((value) => ({ value, label: ORIGEN_CUENTA[value] }));
  protected readonly routers = injectRoutersOpciones();
  protected readonly planes = injectPlanesOpciones();
  protected readonly routerOpciones = computed(() => (this.routers.data() ?? []).map((r) => ({ value: r.id, label: r.nombre })));
  protected readonly planOpciones = computed(() => (this.planes.data() ?? []).map((p) => ({ value: p.id, label: p.nombre })));
}
