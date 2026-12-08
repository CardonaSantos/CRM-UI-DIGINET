import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { AppGrid } from '@nova/app';
import { injectActividadTickets, injectFacturacionMensual } from '../data-access/dashboard.queries';
import { DashboardChartCard } from './chart-card';
import { creadosYResueltos, facturadoYCobrado } from './dashboard.charts';

const MESES = 6;
const ALTO = '14rem';

/** Adelanto de Finanzas y Operación en el Resumen: periodo corto y fijo. */
@Component({
  selector: 'nv-dashboard-resumen-tendencia',
  imports: [AppGrid, DashboardChartCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <app-grid [cols]="{ base: 1, md: 2 }">
      <nv-dashboard-chart-card
        size="sm"
        title="Facturado y cobrado"
        description="Últimos 6 meses; el actual va a medias"
        link="/inicio"
        [queryParams]="{ tab: 'finanzas' }"
        linkLabel="Ver finanzas"
        [query]="facturacion"
        [empty]="facturacion.data()?.meses?.length === 0"
        emptyTitle="Sin facturación en el periodo"
        [options]="mensual()"
        [height]="alto"
      />
      <nv-dashboard-chart-card
        size="sm"
        title="Tickets creados y resueltos"
        description="Últimos 7 días, hoy incluido"
        link="/inicio"
        [queryParams]="{ tab: 'operacion' }"
        linkLabel="Ver operación"
        [query]="actividad"
        [options]="tickets()"
        [height]="alto"
      />
    </app-grid>
  `,
})
export class DashboardResumenTendencia {
  protected readonly alto = ALTO;
  protected readonly facturacion = injectFacturacionMensual(() => MESES);
  protected readonly actividad = injectActividadTickets(() => ({ preset: '7D' }));

  protected readonly mensual = computed(() => {
    const data = this.facturacion.data();
    return data ? facturadoYCobrado(data) : null;
  });

  protected readonly tickets = computed(() => {
    const data = this.actividad.data();
    return data ? creadosYResueltos(data) : null;
  });
}
