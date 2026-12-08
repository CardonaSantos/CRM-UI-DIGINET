import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { lucideTicket, lucideWrench } from '@ng-icons/lucide';
import {
  AppButton,
  AppGrid,
  AppInline,
  AppPage,
  AppSpan,
  type AppStatItem,
  formatDateRange,
} from '@nova/app';
import { Authorization, CRM_PERMISSION as P } from '@nova/core/auth';
import { injectInvalidateOn } from '@nova/core/realtime';
import type { ActividadDiaTecnico } from '../data-access/dashboard.models';
import { dashboardKeys, injectPanelTecnico } from '../data-access/dashboard.queries';
import { DashboardChartCard } from '../ui/chart-card';
import { columnas } from '../ui/dashboard.charts';
import { DashboardStatsCard } from '../ui/stats-card';

const dia = (d: ActividadDiaTecnico | null | undefined) => (d ? `${d.etiqueta} · ${d.total}` : null);

/** Inicio del técnico, pensado para el teléfono: primero lo que tiene que hacer. */
@Component({
  selector: 'nv-panel-tecnico-page',
  imports: [AppPage, AppGrid, AppSpan, AppInline, AppButton, DashboardStatsCard, DashboardChartCard],
  providers: [provideIcons({ lucideTicket, lucideWrench })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page title="Inicio">
      <app-grid [cols]="{ base: 1, md: 2 }">
        <nv-dashboard-stats-card title="Mis tickets" [query]="panel" [items]="tickets()" />
        <nv-dashboard-stats-card title="Mis instalaciones" [query]="panel" [items]="instalaciones()" />

        <app-inline [appSpan]="{ md: 2 }">
          @if (verTickets) {
            <app-button leftIcon="lucideTicket" (click)="ir('/tickets/tecnico')">Ver mis tickets</app-button>
          }
          @if (verInstalaciones) {
            <app-button variant="outline" leftIcon="lucideWrench" (click)="ir('/instalaciones/tecnico')">
              Ver mis instalaciones
            </app-button>
          }
        </app-inline>

        <nv-dashboard-stats-card
          title="Terminado este mes"
          [description]="periodo()"
          [footnote]="dias()"
          [query]="panel"
          [items]="productividad()"
        />
        <nv-dashboard-stats-card title="Ritmo y tiempos" [query]="panel" [items]="ritmo()" />

        <nv-dashboard-chart-card
          [appSpan]="{ md: 2 }"
          title="Actividad diaria"
          [description]="periodo()"
          [query]="panel"
          [totals]="destacados()"
          [options]="diaria()"
        />
      </app-grid>
    </app-page>
  `,
})
export class PanelTecnicoPage {
  private readonly router = inject(Router);
  private readonly authz = inject(Authorization);
  protected readonly verTickets = this.authz.can(P.TICKETS_TECNICO_GESTIONAR);
  protected readonly verInstalaciones = this.authz.can(P.INSTALACIONES_TECNICO_VER);

  protected readonly panel = injectPanelTecnico();

  protected readonly periodo = computed(() => {
    const p = this.panel.data()?.periodo;
    return p ? formatDateRange(p.inicioMes, p.finMes) : undefined;
  });

  protected readonly tickets = computed((): AppStatItem[] => {
    const c = this.panel.data()?.cargaActual;
    return [
      { label: 'Pendientes', value: c?.ticketsPendientes },
      { label: 'Para trabajar', value: c?.ticketsListosParaTrabajar },
      { label: 'Urgentes', value: c?.ticketsUrgentes, tone: c?.ticketsUrgentes ? 'danger' : undefined },
      { label: 'Más de 48 h', value: c?.ticketsConMas48Horas, tone: c?.ticketsConMas48Horas ? 'warning' : undefined },
    ];
  });

  protected readonly instalaciones = computed((): AppStatItem[] => {
    const c = this.panel.data()?.cargaActual;
    return [
      { label: 'Pendientes', value: c?.instalacionesPendientes },
      { label: 'Para hoy', value: c?.instalacionesProgramadasHoy },
      {
        label: 'Atrasadas',
        value: c?.instalacionesAtrasadas,
        tone: c?.instalacionesAtrasadas ? 'danger' : undefined,
      },
    ];
  });

  protected readonly productividad = computed((): AppStatItem[] => {
    const p = this.panel.data()?.productividadMes;
    return [
      { label: 'Tickets resueltos', value: p?.ticketsResueltos },
      { label: 'Instalaciones', value: p?.instalacionesCompletadas },
      { label: 'Trabajos', value: p?.trabajosCompletados },
      { label: 'Días con actividad', value: p?.diasConActividad },
    ];
  });

  protected readonly dias = computed(() => {
    const p = this.panel.data()?.periodo;
    return p ? `${p.diasTranscurridos} días transcurridos del mes` : undefined;
  });

  protected readonly ritmo = computed((): AppStatItem[] => {
    const data = this.panel.data();
    const p = data?.productividadMes;
    const t = data?.tiempos;
    return [
      { label: 'Tickets por día', value: p?.promedioTicketsPorDia },
      { label: 'Tickets por semana', value: p?.ritmoSemanalTickets },
      { label: 'Trabajos por día activo', value: p?.promedioTrabajosPorDiaActivo },
      { label: 'Resolver un ticket', value: t?.promedioResolucionTicketMinutos ?? null, format: 'duration' },
      { label: 'Una instalación', value: t?.promedioInstalacionMinutos ?? null, format: 'duration' },
    ];
  });

  protected readonly destacados = computed((): AppStatItem[] => {
    const r = this.panel.data()?.resumenActividad;
    return [
      { label: 'Día más productivo', value: dia(r?.diaMasProductivo), format: 'text' },
      { label: 'Menos productivo con actividad', value: dia(r?.diaMenosProductivoConActividad), format: 'text' },
    ];
  });

  protected readonly diaria = computed(() => {
    const data = this.panel.data();
    return data
      ? columnas({
          source: data.actividadDiaria,
          categoria: 'etiqueta',
          series: [
            { campo: 'tickets', nombre: 'Tickets', stack: 'dia' },
            { campo: 'instalaciones', nombre: 'Instalaciones', stack: 'dia' },
          ],
        })
      : null;
  });

  constructor() {
    injectInvalidateOn(['ticket-soporte:asignacion-cambiada'], [dashboardKeys.panelTecnico()]);
  }

  protected ir(ruta: string): void {
    void this.router.navigateByUrl(ruta);
  }
}
