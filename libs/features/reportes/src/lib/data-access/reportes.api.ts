import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '@nova/core/http';
import { toHttpParams } from '@nova/shared/util';
import type {
  ReporteClientesQuery,
  ReporteCobranzaQuery,
  ReporteFacturacionQuery,
  ReporteIngresosPlanQuery,
  ReporteMatrizPagosQuery,
  ReportePppoeQuery,
  ReporteProductividadQuery,
  ReporteMorosidadQuery,
  ReporteTicketsQuery,
} from './reportes.models';

/** Todo es lectura: ninguno de estos reportes cambia datos. */
@Injectable({ providedIn: 'root' })
export class ReportesApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_BASE_URL)}`;

  clientes(query: ReporteClientesQuery) {
    return this.http.get(`${this.url}/excel-reports/clientes`, { params: toHttpParams(query), responseType: 'blob' });
  }

  facturacion(query: ReporteFacturacionQuery) {
    return this.http.get(`${this.url}/excel-reports/facturacion`, { params: toHttpParams(query), responseType: 'blob' });
  }

  tickets(query: ReporteTicketsQuery) {
    return this.http.get(`${this.url}/excel-reports/tickets`, { params: toHttpParams(query), responseType: 'blob' });
  }

  cobranza(query: ReporteCobranzaQuery) {
    return this.http.get(`${this.url}/excel-reports/cobranza`, { params: toHttpParams(query), responseType: 'blob' });
  }


  productividad(query: ReporteProductividadQuery) {
    return this.http.get(`${this.url}/excel-reports/productividad-tecnica`, { params: toHttpParams(query), responseType: 'blob' });
  }

  pppoe(query: ReportePppoeQuery) {
    return this.http.get(`${this.url}/excel-reports/clientes-pppoe`, { params: toHttpParams(query), responseType: 'blob' });
  }

  matrizPagos(query: ReporteMatrizPagosQuery) {
    return this.http.get(`${this.url}/excel-reports/matriz-pagos`, { params: toHttpParams(query), responseType: 'blob' });
  }

  ingresosPlan(query: ReporteIngresosPlanQuery) {
    return this.http.get(`${this.url}/excel-reports/ingresos-por-plan`, { params: toHttpParams(query), responseType: 'blob' });
  }

  morosidad(query: ReporteMorosidadQuery) {
    return this.http.get(`${this.url}/excel-reports/morosidad`, { params: toHttpParams(query), responseType: 'blob' });
  }
}
