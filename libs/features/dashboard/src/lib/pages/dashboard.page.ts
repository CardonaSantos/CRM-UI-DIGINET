import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import {
  AppPage,
  AppPageFilters,
  AppTab,
  type AppTabItem,
  AppTabs,
  injectUrlState,
  injectUrlTab,
  urlDay,
  urlEnum,
} from '@nova/app';
import { injectInvalidateOn } from '@nova/core/realtime';
import { ticketsKeys } from '@nova/core/tickets';
import {
  AGRUPACIONES_UBICACION,
  type ActividadTicketsQuery,
  PRESETS_ACTIVIDAD,
} from '../data-access/dashboard.models';
import { dashboardKeys } from '../data-access/dashboard.queries';
import { DashboardClientesTab } from '../ui/clientes-tab';
import { DashboardFiltros, MESES } from '../ui/dashboard-filtros';
import { DashboardFinanzasTab } from '../ui/finanzas-tab';
import { DashboardOperacionTab } from '../ui/operacion-tab';
import { DashboardResumenTab } from '../ui/resumen-tab';

const TAB_IDS = ['resumen', 'finanzas', 'clientes', 'operacion'] as const;

const TABS: AppTabItem[] = [
  { id: 'resumen', label: 'Resumen' },
  { id: 'finanzas', label: 'Finanzas' },
  { id: 'clientes', label: 'Clientes' },
  { id: 'operacion', label: 'Operación' },
];

@Component({
  selector: 'nv-dashboard-page',
  imports: [
    AppPage,
    AppPageFilters,
    AppTabs,
    AppTab,
    DashboardFiltros,
    DashboardResumenTab,
    DashboardFinanzasTab,
    DashboardClientesTab,
    DashboardOperacionTab,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page title="Inicio">
      @if (modoFiltros(); as modo) {
        <nv-dashboard-filtros appPageFilters [modo]="modo" [value]="filtros.value()" (changed)="filtros.patch($event)" />
      }
      <app-tabs ariaLabel="Secciones del inicio" [tabs]="tabs" [value]="tab.value()" (valueChange)="tab.set($event)">
        <ng-template appTab="resumen"><nv-dashboard-resumen-tab /></ng-template>
        <ng-template appTab="finanzas"><nv-dashboard-finanzas-tab [meses]="meses()" /></ng-template>
        <ng-template appTab="clientes">
          <nv-dashboard-clientes-tab
            [meses]="meses()"
            [agrupar]="filtros.value().agrupar"
            (agruparChange)="filtros.patch({ agrupar: $event })"
          />
        </ng-template>
        <ng-template appTab="operacion"><nv-dashboard-operacion-tab [consulta]="consultaTickets()" /></ng-template>
      </app-tabs>
    </app-page>
  `,
})
export class DashboardPage {
  protected readonly tabs = TABS;
  protected readonly tab = injectUrlTab(TAB_IDS);
  protected readonly filtros = injectUrlState({
    meses: urlEnum(MESES, '12'),
    agrupar: urlEnum(AGRUPACIONES_UBICACION, 'ZONA'),
    preset: urlEnum(PRESETS_ACTIVIDAD, '7D'),
    desde: urlDay(),
    hasta: urlDay(),
  });

  protected readonly meses = computed(() => Number(this.filtros.value().meses));

  protected readonly modoFiltros = computed((): 'meses' | 'tickets' | null => {
    const tab = this.tab.value();
    if (tab === 'resumen') return null;
    return tab === 'operacion' ? 'tickets' : 'meses';
  });

  protected readonly consultaTickets = computed((): ActividadTicketsQuery => {
    const { preset, desde, hasta } = this.filtros.value();
    // `desde` y `hasta` solo viajan con el rango personalizado.
    return preset === 'CUSTOM' ? { preset, desde: desde ?? undefined, hasta: hasta ?? undefined } : { preset };
  });

  constructor() {
    // En la página, no en cada pestaña: así también envejece lo que no está a la vista.
    injectInvalidateOn(
      ['facturacion:cambiada'],
      [dashboardKeys.resumen(), dashboardKeys.cobros(), dashboardKeys.finanzas(), dashboardKeys.cartera()],
    );
    injectInvalidateOn(['ruta-cobro:cambiada'], [dashboardKeys.cobros()]);
    injectInvalidateOn(['ticket-soporte:estado-cambiado'], [ticketsKeys.all, dashboardKeys.actividadesTickets()]);
  }
}
