import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { AppGrid, AppSpan, type AppListItem, type AppStatItem, formatDateRange } from '@nova/app';
import { Authorization, CRM_PERMISSION as P } from '@nova/core/auth';
import {
  type BandejaTicket,
  PRIORIDAD_TICKET,
  type Ticket,
  injectResumenMetricasTickets,
  injectTicketsList,
} from '@nova/core/tickets';
import type { EstadoCobranzaCliente } from '@nova/shared/models';
import { injectCobrosDashboard, injectResumenDashboard } from '../data-access/dashboard.queries';
import { DashboardListCard } from './list-card';
import { DashboardResumenTendencia } from './resumen-tendencia';
import { DashboardStatsCard } from './stats-card';

/** Filas que se piden: la lista muestra unas 5 y desplaza el resto. */
const EN_CURSO = 10;

function filaTicket(t: Ticket): AppListItem {
  const prioridad = PRIORIDAD_TICKET[t.prioridad];
  return {
    id: t.id,
    title: t.titulo ?? `Ticket #${t.id}`,
    subtitle: [t.cliente?.nombre, t.tecnico?.nombre ?? 'Sin técnico'].filter(Boolean).join(' · '),
    badge: prioridad,
    link: `/tickets/${t.id}`,
  };
}

const cobranza = (estadoCobranza: EstadoCobranzaCliente) => ({ link: '/clientes', queryParams: { estadoCobranza } });

/** "¿Qué necesita atención hoy?": estado actual, tendencia corta y pendientes. */
@Component({
  selector: 'nv-dashboard-resumen-tab',
  imports: [AppGrid, AppSpan, DashboardStatsCard, DashboardListCard, DashboardResumenTendencia],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-grid [cols]="{ base: 1, md: 2, xl: 4 }">
      <nv-dashboard-stats-card
        [appSpan]="{ md: 2 }"
        title="Cobranza"
        description="Hoy, sin desinstalados"
        [query]="resumen"
        [items]="clientesPorCobranza()"
        [bar]="true"
      />
      <nv-dashboard-stats-card
        [appSpan]="{ md: 2 }"
        title="Facturación del mes"
        [description]="periodo()"
        [query]="resumen"
        [items]="facturacion()"
      />
      <nv-dashboard-stats-card
        [appSpan]="{ md: 2 }"
        title="Servicio"
        [description]="cartera()"
        [query]="resumen"
        [items]="servicio()"
      />
      <nv-dashboard-stats-card
        [appSpan]="{ md: 2 }"
        title="Tickets hoy"
        link="/tickets"
        [query]="metricas"
        [items]="tickets()"
      />

      <nv-dashboard-resumen-tendencia [appSpan]="{ md: 2, xl: 4 }" />

      <nv-dashboard-list-card
        title="En proceso"
        [description]="total(enProceso.data()?.meta?.total)"
        link="/tickets"
        [queryParams]="{ bandeja: 'EN_PROCESO' }"
        [query]="enProceso"
        [items]="filasEnProceso()"
        emptyTitle="No hay tickets en proceso"
      />
      <nv-dashboard-list-card
        title="En revisión"
        [description]="total(enRevision.data()?.meta?.total)"
        link="/tickets"
        [queryParams]="{ bandeja: 'EN_REVISION' }"
        [query]="enRevision"
        [items]="filasEnRevision()"
        emptyTitle="No hay tickets por revisar"
      />
      <nv-dashboard-list-card
        title="Rutas de cobro abiertas"
        [link]="verRutas ? '/rutas-cobro' : undefined"
        [query]="cobros"
        [items]="rutas()"
        emptyTitle="No hay rutas abiertas"
      />
      <nv-dashboard-list-card
        title="Más facturas sin pagar"
        link="/clientes"
        [queryParams]="{ estadoCobranza: 'MOROSO' }"
        [query]="cobros"
        [items]="morosos()"
        emptyTitle="No hay clientes con deuda"
      />
    </app-grid>
  `,
})
export class DashboardResumenTab {
  protected readonly verRutas = inject(Authorization).can(P.RUTAS_COBRO_VER);

  protected readonly resumen = injectResumenDashboard();
  protected readonly cobros = injectCobrosDashboard();
  protected readonly metricas = injectResumenMetricasTickets();
  protected readonly enProceso = this.bandeja('EN_PROCESO');
  protected readonly enRevision = this.bandeja('EN_REVISION');

  /** Periodo de la facturación y cuántas facturas cuenta. */
  protected readonly periodo = computed(() => {
    const data = this.resumen.data();
    if (!data) return undefined;
    const { facturasEmitidasMes, facturasPagadasMes } = data.facturacion;
    return `${formatDateRange(data.periodo.desde, data.periodo.hasta)} · ${facturasEmitidasMes} emitidas · ${facturasPagadasMes} pagadas`;
  });

  protected readonly clientesPorCobranza = computed((): AppStatItem[] => {
    const c = this.resumen.data()?.clientes.cobranza;
    return [
      { label: 'Al día', value: c?.alDia, barTone: 'success', ...cobranza('AL_DIA') },
      { label: 'Pago pendiente', value: c?.pagoPendiente, barTone: 'info', ...cobranza('PAGO_PENDIENTE') },
      { label: 'Atrasados', value: c?.atrasados, tone: 'warning', barTone: 'warning', ...cobranza('ATRASADO') },
      { label: 'Morosos', value: c?.morosos, tone: 'danger', barTone: 'danger', ...cobranza('MOROSO') },
    ];
  });

  protected readonly facturacion = computed((): AppStatItem[] => {
    const f = this.resumen.data()?.facturacion;
    return [
      { label: 'Facturado', value: f?.montoFacturadoMes, format: 'money' },
      { label: 'Cobrado', value: f?.montoCobradoMes, format: 'money' },
      { label: 'Pendiente', value: f?.montoPendienteMes, format: 'money' },
    ];
  });

  protected readonly servicio = computed((): AppStatItem[] => {
    const s = this.resumen.data()?.clientes.servicio;
    return [
      { label: 'Activos', value: s?.activos },
      { label: 'Suspendidos', value: s?.suspendidos },
      { label: 'Por activar', value: s?.pendientesActivacion },
      { label: 'En instalación', value: s?.enInstalacion },
    ];
  });

  protected readonly cartera = computed(() => {
    const c = this.resumen.data()?.clientes;
    return c
      ? `Cartera ${c.resumen.carteraActual} · en sistema ${c.resumen.totalEnSistema} · desinstalados ${c.servicio.desinstalados}`
      : undefined;
  });

  protected readonly tickets = computed((): AppStatItem[] => {
    const a = this.metricas.data()?.ahora;
    return [
      { label: 'Activos', value: a?.activos, link: '/tickets' },
      { label: 'En proceso', value: a?.enProceso, link: '/tickets', queryParams: { bandeja: 'EN_PROCESO' } },
      { label: 'Asignados hoy', value: a?.asignadosHoy },
      { label: 'Resueltos hoy', value: a?.resueltosHoy },
    ];
  });

  protected readonly filasEnProceso = computed(() => this.enProceso.data()?.data.map(filaTicket) ?? []);
  protected readonly filasEnRevision = computed(() => this.enRevision.data()?.data.map(filaTicket) ?? []);

  protected readonly rutas = computed((): AppListItem[] =>
    (this.cobros.data()?.rutasActiva ?? []).map((r) => ({
      id: r.id,
      title: r.nombreRuta,
      subtitle: r.cobrador,
      value: `${r.totalClientes} clientes`,
      link: this.verRutas ? `/rutas-cobro/${r.id}` : undefined,
    })),
  );

  protected readonly morosos = computed((): AppListItem[] =>
    (this.cobros.data()?.morosoTop ?? []).map((m) => ({
      id: m.id,
      title: m.nombre,
      value: `${m.cantidad} facturas`,
      link: `/clientes/${m.id}`,
    })),
  );

  protected total(n: number | undefined): string | undefined {
    return n === undefined ? undefined : `${n} en total`;
  }

  private bandeja(bandeja: BandejaTicket) {
    return injectTicketsList(() => ({ bandeja, limit: EN_CURSO }));
  }
}
