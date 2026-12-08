import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import {
  AppEmptyState,
  AppGrid,
  AppSpan,
  AppStatCard,
  type AppStatItem,
  formatDateRange,
} from '@nova/app';
import { PRIORIDAD_TICKET } from '@nova/core/tickets';
import type { PrioridadTicket } from '@nova/shared/models';
import type { ActividadTicketsQuery, ComparacionPeriodos } from '../data-access/dashboard.models';
import { injectActividadTickets } from '../data-access/dashboard.queries';
import { DashboardChartCard } from './chart-card';
import { columnas, creadosYResueltos } from './dashboard.charts';
import { DashboardStatsCard } from './stats-card';

const PRIORIDADES = Object.keys(PRIORIDAD_TICKET) as PrioridadTicket[];

/** Tickets del rango elegido en la barra de la página. */
@Component({
  selector: 'nv-dashboard-tickets-actividad',
  imports: [AppGrid, AppSpan, AppStatCard, AppEmptyState, DashboardChartCard, DashboardStatsCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (faltanFechas()) {
      <app-empty-state title="Elige las fechas" description="El rango personalizado necesita desde y hasta." />
    } @else {
      <app-grid [cols]="{ base: 1, md: 2, xl: 4 }">
        <app-stat-card
          title="Tickets creados"
          [loading]="actividad.isPending()"
          [value]="actividad.data()?.resumen?.creados ?? null"
          [delta]="variacion(actividad.data()?.comparativa?.creados)"
          [invertDelta]="true"
          [hint]="comparado()"
        />
        <app-stat-card
          title="Tickets resueltos"
          [loading]="actividad.isPending()"
          [value]="actividad.data()?.resumen?.resueltos ?? null"
          [delta]="variacion(actividad.data()?.comparativa?.resueltos)"
          [hint]="comparado()"
        />
        <nv-dashboard-stats-card
          title="Pendientes hoy"
          link="/tickets"
          [query]="actividad"
          [items]="pendientes()"
        />
        <nv-dashboard-stats-card title="Tiempos promedio" [query]="actividad" [items]="tiempos()" />

        <nv-dashboard-chart-card
          [appSpan]="{ md: 2 }"
          title="Creados y resueltos"
          [description]="periodo()"
          [query]="actividad"
          [options]="serie()"
        />
        <nv-dashboard-chart-card
          [appSpan]="{ md: 2 }"
          title="Por prioridad"
          [description]="periodo()"
          [query]="actividad"
          [options]="prioridades()"
        />
      </app-grid>
    }
  `,
})
export class DashboardTicketsActividad {
  readonly consulta = input.required<ActividadTicketsQuery>();

  protected readonly actividad = injectActividadTickets(() => this.consulta());

  protected readonly faltanFechas = computed(() => {
    const q = this.consulta();
    return q.preset === 'CUSTOM' && (!q.desde || !q.hasta);
  });

  protected readonly periodo = computed(() => {
    const p = this.actividad.data()?.periodo;
    return p ? formatDateRange(p.desde, p.hasta) : undefined;
  });

  protected readonly comparado = computed(() => {
    const anterior = this.actividad.data()?.comparativa?.periodoAnterior;
    return anterior ? `vs. ${formatDateRange(anterior.desde, anterior.hasta)}` : undefined;
  });

  protected readonly pendientes = computed((): AppStatItem[] => {
    const r = this.actividad.data()?.resumen;
    return [
      { label: 'Pendientes', value: r?.pendientesActuales },
      { label: 'Urgentes', value: r?.urgentesPendientes, tone: r?.urgentesPendientes ? 'danger' : undefined },
      { label: 'Altos', value: r?.altosPendientes },
      { label: 'Más de 48 h', value: r?.pendientesMas48Horas, tone: r?.pendientesMas48Horas ? 'warning' : undefined },
    ];
  });

  protected readonly tiempos = computed((): AppStatItem[] => {
    const t = this.actividad.data()?.tiempos;
    return [
      { label: 'Primera atención', value: t?.promedioPrimeraAtencionMinutos ?? null, format: 'duration' },
      { label: 'Resolución', value: t?.promedioResolucionMinutos ?? null, format: 'duration' },
    ];
  });

  protected readonly serie = computed(() => {
    const data = this.actividad.data();
    return data ? creadosYResueltos(data) : null;
  });

  protected readonly prioridades = computed(() => {
    const p = this.actividad.data()?.prioridades;
    return p
      ? columnas({
          source: PRIORIDADES.map((prioridad) => ({
            nombre: PRIORIDAD_TICKET[prioridad].label,
            creados: p.creadosPeriodo[prioridad],
            resueltos: p.resueltosPeriodo[prioridad],
            pendientes: p.pendientesActuales[prioridad],
          })),
          categoria: 'nombre',
          series: [
            { campo: 'creados', nombre: 'Creados' },
            { campo: 'resueltos', nombre: 'Resueltos' },
            { campo: 'pendientes', nombre: 'Pendientes hoy' },
          ],
        })
      : null;
  });

  /** `null` (sin con qué comparar) oculta la variación. */
  protected variacion(c: ComparacionPeriodos | undefined): number | undefined {
    return c?.variacionPorcentaje ?? undefined;
  }
}
