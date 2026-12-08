import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '@nova/core/http';
import { toHttpParams } from '@nova/shared/util';
import type * as M from './dashboard.models';

@Injectable({ providedIn: 'root' })
export class DashboardApi {
  private readonly http = inject(HttpClient);
  private readonly base = `${inject(API_BASE_URL)}/dashboard`;

  private get<T>(path: string, query: object = {}) {
    return this.http.get<T>(`${this.base}/${path}`, { params: toHttpParams(query) });
  }

  resumen() {
    return this.get<M.ResumenDashboard>('resumen');
  }
  cobros() {
    return this.get<M.CobrosDashboard>('cobros');
  }
  facturacionMensual(meses: number) {
    return this.get<M.FacturacionMensual>('facturacion-mensual', { meses });
  }
  cobradoPorMetodo(meses: number) {
    return this.get<M.CobradoPorMetodo>('cobrado-por-metodo', { meses });
  }
  deudaAntiguedad() {
    return this.get<M.DeudaAntiguedad>('deuda-antiguedad');
  }
  clientesPorPlan() {
    return this.get<M.ClientesPorPlan>('clientes-por-plan');
  }
  clientesPorUbicacion(agrupar: M.AgrupacionUbicacion) {
    return this.get<M.ClientesPorUbicacion>('clientes-por-ubicacion', { agrupar });
  }
  evolucionCartera(meses: number) {
    return this.get<M.EvolucionCartera>('evolucion-cartera', { meses });
  }
  instalacionesMes() {
    return this.get<M.InstalacionesMes>('instalaciones-mes');
  }
  instalacionesHistoricas() {
    return this.get<M.InstalacionesHistoricas>('instalaciones-historicas');
  }
  actividadTickets(query: M.ActividadTicketsQuery) {
    return this.get<M.ActividadTickets>('tickets-actividad', query);
  }
  panelTecnico() {
    return this.get<M.PanelTecnico>('panel-tecnico');
  }
}
