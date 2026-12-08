import { inject } from '@angular/core';
import { injectMutation } from '@tanstack/angular-query';
import { downloadBlob, toDayString } from '@nova/shared/util';
import { lastValueFrom, type Observable } from 'rxjs';
import { ReportesApi } from './reportes.api';
import type {
  ReporteClientesQuery,
  ReporteCobranzaQuery,
  ReporteIngresosPlanQuery,
  ReporteMatrizPagosQuery,
  ReportePppoeQuery,
  ReporteProductividadQuery,
  ReporteMorosidadQuery,
  ReporteFacturacionQuery,
  ReporteTicketsQuery,
} from './reportes.models';

/** Pide el libro y lo descarga; el botón usa `isPending` como `[loading]`. */
function descarga<T>(nombre: string, llamada: (api: ReportesApi, arg: T) => Observable<Blob>) {
  const api = inject(ReportesApi);
  return injectMutation(() => ({
    mutationFn: (arg: T) => lastValueFrom(llamada(api, arg)),
    onSuccess: (libro: Blob) => downloadBlob(libro, `${nombre}_${toDayString(new Date())}.xlsx`),
  }));
}

export const injectReporteClientes = () => descarga<ReporteClientesQuery>('reporte_clientes', (api, q) => api.clientes(q));
export const injectReporteFacturacion = () => descarga<ReporteFacturacionQuery>('reporte_facturacion', (api, q) => api.facturacion(q));
export const injectReporteTickets = () => descarga<ReporteTicketsQuery>('reporte_tickets', (api, q) => api.tickets(q));
export const injectReporteProductividad = () => descarga<ReporteProductividadQuery>('productividad_tecnica', (api, q) => api.productividad(q));
export const injectReportePppoe = () => descarga<ReportePppoeQuery>('reporte_clientes_pppoe', (api, q) => api.pppoe(q));
export const injectReporteMatrizPagos = () => descarga<ReporteMatrizPagosQuery>('matriz_de_pagos', (api, q) => api.matrizPagos(q));
export const injectReporteIngresosPlan = () => descarga<ReporteIngresosPlanQuery>('reporte_ingresos_por_plan', (api, q) => api.ingresosPlan(q));
export const injectReporteMorosidad = () => descarga<ReporteMorosidadQuery>('reporte_morosidad', (api, q) => api.morosidad(q));
export const injectReporteCobranza = () => descarga<ReporteCobranzaQuery>('reporte_cobranza', (api, q) => api.cobranza(q));
