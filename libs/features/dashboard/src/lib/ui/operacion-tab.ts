import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import {
  AppGrid,
  AppStack,
  type AppStatItem,
  formatDateRange,
  formatPeriodKey,
} from '@nova/app';
import type { ActividadTicketsQuery } from '../data-access/dashboard.models';
import { injectInstalacionesHistoricas, injectInstalacionesMes } from '../data-access/dashboard.queries';
import { DashboardChartCard } from './chart-card';
import { columnas } from './dashboard.charts';
import { DashboardTicketsActividad } from './tickets-actividad';

const SERIES = [
  { campo: 'instalaciones', nombre: 'Instalaciones' },
  { campo: 'desinstalaciones', nombre: 'Desinstalaciones' },
];

@Component({
  selector: 'nv-dashboard-operacion-tab',
  imports: [AppStack, AppGrid, DashboardTicketsActividad, DashboardChartCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-stack gap="lg">
      <nv-dashboard-tickets-actividad [consulta]="consulta()" />
      <app-grid [cols]="{ base: 1, xl: 2 }">
        <nv-dashboard-chart-card
          title="Instalaciones del mes en curso"
          [description]="periodoMes()"
          [query]="mes"
          [totals]="totalesMes()"
          [options]="diaria()"
        />
        <nv-dashboard-chart-card
          title="Instalaciones de los últimos meses"
          [description]="periodoHistorico()"
          [footnote]="promedios()"
          [query]="historicas"
          [totals]="totalesHistoricos()"
          [options]="mensual()"
        />
      </app-grid>
    </app-stack>
  `,
})
export class DashboardOperacionTab {
  readonly consulta = input.required<ActividadTicketsQuery>();

  protected readonly mes = injectInstalacionesMes();
  protected readonly historicas = injectInstalacionesHistoricas();

  protected readonly periodoMes = computed(() => this.rango(this.mes.data()?.periodo));
  protected readonly periodoHistorico = computed(() => this.rango(this.historicas.data()?.periodo));
  protected readonly totalesMes = computed(() => this.totales(this.mes.data()?.totales));
  protected readonly totalesHistoricos = computed(() => this.totales(this.historicas.data()?.totales));

  protected readonly promedios = computed(() => {
    const t = this.historicas.data()?.totales;
    return t
      ? `Promedio al mes: ${t.promedioInstalacionesMes} instalaciones · ${t.promedioDesinstalacionesMes} desinstalaciones`
      : undefined;
  });

  protected readonly diaria = computed(() => {
    const data = this.mes.data();
    return data
      ? columnas({
          source: data.actividadDiaria.map((d) => ({ ...d, etiqueta: formatPeriodKey(d.fecha) })),
          categoria: 'etiqueta',
          series: SERIES,
        })
      : null;
  });

  protected readonly mensual = computed(() => {
    const data = this.historicas.data();
    return data
      ? columnas({
          source: data.actividadMensual.map((m) => ({ ...m, etiqueta: formatPeriodKey(m.mes) })),
          categoria: 'etiqueta',
          series: [...SERIES, { campo: 'balance', nombre: 'Balance', type: 'line' }],
        })
      : null;
  });

  private totales(t?: { instalaciones: number; desinstalaciones: number; balance: number }): AppStatItem[] {
    return [
      { label: 'Instalaciones', value: t?.instalaciones },
      { label: 'Desinstalaciones', value: t?.desinstalaciones },
      { label: 'Balance', value: t?.balance, tone: t && t.balance < 0 ? 'danger' : undefined },
    ];
  }

  private rango(p?: { desde: string; hasta: string }): string | undefined {
    return p ? formatDateRange(p.desde, p.hasta) : undefined;
  }
}
