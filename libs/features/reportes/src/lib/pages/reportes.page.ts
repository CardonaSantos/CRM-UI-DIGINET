import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AppPage, AppPageTabs, AppSegmented, injectUrlTab } from '@nova/app';
import { ReporteClientes } from '../ui/reporte-clientes';
import { ReporteCobranza } from '../ui/reporte-cobranza';
import { ReporteFacturacion } from '../ui/reporte-facturacion';
import { ReporteIngresosPlan } from '../ui/reporte-ingresos-plan';
import { ReporteMatrizPagos } from '../ui/reporte-matriz-pagos';
import { ReporteMorosidad } from '../ui/reporte-morosidad';
import { ReporteProductividad } from '../ui/reporte-productividad';
import { ReportePppoe } from '../ui/reporte-pppoe';
import { ReporteTickets } from '../ui/reporte-tickets';

const PESTANAS = ['clientes', 'facturacion', 'tickets', 'cobranza', 'morosidad', 'ingresos-plan', 'matriz-pagos', 'pppoe', 'productividad'] as const;

/** Archivos de Excel con lo que el servidor sabe de clientes, facturación, tickets, cobranza, morosidad, ingresos por plan, matriz de pagos, PPPoE y productividad técnica. */
@Component({
  selector: 'nv-reportes-page',
  imports: [AppPage, AppPageTabs, AppSegmented, ReporteClientes, ReporteFacturacion, ReporteTickets, ReporteCobranza, ReporteMorosidad, ReporteIngresosPlan, ReporteMatrizPagos, ReportePppoe, ReporteProductividad],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page title="Reportes" backLink="/" [breadcrumbs]="[{ label: 'Reportes' }]">
      <app-segmented appPageTabs ariaLabel="Qué reporte descargar" [options]="vistas" [value]="tab.value()" (valueChange)="tab.set($event)" />
      @switch (tab.value()) {
        @case ('clientes') { <nv-reporte-clientes /> }
        @case ('facturacion') { <nv-reporte-facturacion /> }
        @case ('tickets') { <nv-reporte-tickets /> }
        @case ('cobranza') { <nv-reporte-cobranza /> }
        @case ('morosidad') { <nv-reporte-morosidad /> }
        @case ('ingresos-plan') { <nv-reporte-ingresos-plan /> }
        @case ('matriz-pagos') { <nv-reporte-matriz-pagos /> }
        @case ('pppoe') { <nv-reporte-pppoe /> }
        @case ('productividad') { <nv-reporte-productividad /> }
      }
    </app-page>
  `,
})
export class ReportesPage {
  protected readonly vistas = [
    { value: 'clientes', label: 'Clientes' },
    { value: 'facturacion', label: 'Facturación' },
    { value: 'tickets', label: 'Tickets' },
    { value: 'cobranza', label: 'Cobranza' },
    { value: 'morosidad', label: 'Morosidad' },
    { value: 'ingresos-plan', label: 'Ingresos por plan' },
    { value: 'matriz-pagos', label: 'Matriz de pagos' },
    { value: 'pppoe', label: 'Clientes y PPPoE' },
    { value: 'productividad', label: 'Productividad técnica' },
  ] as const;
  protected readonly tab = injectUrlTab(PESTANAS);
}
