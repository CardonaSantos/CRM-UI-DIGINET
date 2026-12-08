import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  AppCard,
  AppChart,
  type AppChartOptions,
  AppDataReady,
  AppDataState,
  AppGrid,
  AppItemList,
  type AppListItem,
  type AppQueryLike,
  AppSection,
  AppSkeleton,
  AppSpan,
  AppStatGroup,
  type AppStatItem,
  formatDateRange,
} from '@nova/app';

/** Catálogo: composición de un dashboard (docs/guia-dashboards.md). */
@Component({
  selector: 'nv-catalog-dashboard',
  imports: [AppSection, AppGrid, AppSpan, AppCard, AppStatGroup, AppItemList, AppChart, AppSkeleton, AppDataState, AppDataReady],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-section title="Dashboard" description="app-stat-group, app-item-list, appSpan, paleta de series y datos desactualizados">
      <app-grid [cols]="{ base: 1, md: 2, xl: 4 }">
        <app-card [appSpan]="{ md: 2 }" title="Cobranza" [description]="periodo">
          <app-stat-group [items]="cobranza" [bar]="true" />
        </app-card>
        <app-card title="Mayores morosos" link="/clientes">
          <app-item-list ariaLabel="Mayores morosos" [items]="morosos" />
        </app-card>
        <app-card title="Actualización fallida">
          <app-data-state [query]="desactualizado">
            <ng-template appDataReady>Datos de la última carga.</ng-template>
          </app-data-state>
        </app-card>
        <app-card [appSpan]="{ md: 2, xl: 4 }" title="Series" description="Orden fijo de colores; no siguen al acento">
          @defer (on viewport) {
            <app-chart ariaLabel="Cobrado por método y mes" [options]="series" />
          } @placeholder {
            <app-skeleton shape="block" />
          }
        </app-card>
      </app-grid>
    </app-section>
  `,
})
export class CatalogDashboard {
  protected readonly periodo = formatDateRange('2026-11-01', '2026-11-30');

  protected readonly cobranza: AppStatItem[] = [
    { label: 'Al día', value: 2980, barTone: 'success', link: '/clientes', queryParams: { estadoCobranza: 'AL_DIA' } },
    { label: 'Pago pendiente', value: 187, barTone: 'info' },
    { label: 'Atrasados', value: 91, tone: 'warning', barTone: 'warning' },
    { label: 'Morosos', value: 245, tone: 'danger', barTone: 'danger' },
  ];

  protected readonly morosos: AppListItem[] = ['Ana López', 'Carlos Pérez', 'María García', 'Luis Tzul', 'Rosa Ajú', 'Pedro Coy'].map(
    (title, i) => ({ id: i, title, subtitle: 'Zona 1', value: `${8 - i} facturas` }),
  );

  protected readonly desactualizado: AppQueryLike = {
    isPending: () => false,
    isError: () => true,
    error: () => new Error('sin red'),
    data: () => ({}),
    refetch: () => undefined,
  };

  protected readonly series: AppChartOptions = {
    tooltip: { trigger: 'axis' },
    legend: { type: 'scroll', bottom: 0 },
    grid: { left: 8, right: 8, top: 16, bottom: 56 },
    xAxis: { type: 'category', data: ['Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov'] },
    yAxis: { type: 'value' },
    series: ['Efectivo', 'Depósito', 'Tarjeta', 'PayPal', 'Otro', 'Sin definir'].map((name, i) => ({
      name,
      type: 'bar',
      stack: 'total',
      barMaxWidth: 28,
      data: [6, 5, 7, 6, 8, 7].map((v) => (v * 10_000) / (i + 1)),
    })),
  };
}
