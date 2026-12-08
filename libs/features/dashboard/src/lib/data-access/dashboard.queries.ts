import { inject } from '@angular/core';
import { type QueryKey, injectQuery, keepPreviousData } from '@tanstack/angular-query';
import { type Observable, lastValueFrom } from 'rxjs';
import { DashboardApi } from './dashboard.api';
import type { ActividadTicketsQuery, AgrupacionUbicacion } from './dashboard.models';

const all = ['dashboard'] as const;
const finanzas = [...all, 'finanzas'] as const;
const cartera = [...all, 'cartera'] as const;
const actividadTickets = [...all, 'tickets'] as const;

export const dashboardKeys = {
  all,
  resumen: () => [...all, 'resumen'] as const,
  cobros: () => [...all, 'cobros'] as const,
  /** Prefijo de facturación, cobrado por método y deuda. */
  finanzas: () => finanzas,
  facturacionMensual: (meses: number) => [...finanzas, 'mensual', meses] as const,
  cobradoPorMetodo: (meses: number) => [...finanzas, 'metodos', meses] as const,
  deudaAntiguedad: () => [...finanzas, 'deuda'] as const,
  /** Prefijo de planes, ubicación y evolución. */
  cartera: () => cartera,
  clientesPorPlan: () => [...cartera, 'plan'] as const,
  clientesPorUbicacion: (agrupar: AgrupacionUbicacion) => [...cartera, 'ubicacion', agrupar] as const,
  evolucionCartera: (meses: number) => [...cartera, 'evolucion', meses] as const,
  instalacionesMes: () => [...all, 'instalaciones', 'mes'] as const,
  instalacionesHistoricas: () => [...all, 'instalaciones', 'historicas'] as const,
  /** Prefijo de la actividad de tickets en cualquier rango. */
  actividadesTickets: () => actividadTickets,
  actividadTickets: (query: ActividadTicketsQuery) => [...actividadTickets, query] as const,
  panelTecnico: () => [...all, 'panel-tecnico'] as const,
};

/**
 * Query de un bloque: conserva lo anterior al cambiar de filtro y se refresca al
 * volver a la ventana (no todo ni todos los roles tienen evento en vivo).
 */
function injectBlock<T>(options: () => { key: QueryKey; fetch: () => Observable<T>; enabled?: boolean }) {
  return injectQuery(() => {
    const { key, fetch, enabled } = options();
    return {
      queryKey: key,
      queryFn: () => lastValueFrom(fetch()),
      enabled: enabled ?? true,
      placeholderData: keepPreviousData,
      refetchOnWindowFocus: true,
    };
  });
}

export function injectResumenDashboard() {
  const api = inject(DashboardApi);
  return injectBlock(() => ({ key: dashboardKeys.resumen(), fetch: () => api.resumen() }));
}

export function injectCobrosDashboard() {
  const api = inject(DashboardApi);
  return injectBlock(() => ({ key: dashboardKeys.cobros(), fetch: () => api.cobros() }));
}

export function injectFacturacionMensual(meses: () => number) {
  const api = inject(DashboardApi);
  return injectBlock(() => {
    const n = meses();
    return { key: dashboardKeys.facturacionMensual(n), fetch: () => api.facturacionMensual(n) };
  });
}

export function injectCobradoPorMetodo(meses: () => number) {
  const api = inject(DashboardApi);
  return injectBlock(() => {
    const n = meses();
    return { key: dashboardKeys.cobradoPorMetodo(n), fetch: () => api.cobradoPorMetodo(n) };
  });
}

export function injectDeudaAntiguedad() {
  const api = inject(DashboardApi);
  return injectBlock(() => ({ key: dashboardKeys.deudaAntiguedad(), fetch: () => api.deudaAntiguedad() }));
}

export function injectClientesPorPlan() {
  const api = inject(DashboardApi);
  return injectBlock(() => ({ key: dashboardKeys.clientesPorPlan(), fetch: () => api.clientesPorPlan() }));
}

export function injectClientesPorUbicacion(agrupar: () => AgrupacionUbicacion) {
  const api = inject(DashboardApi);
  return injectBlock(() => {
    const by = agrupar();
    return { key: dashboardKeys.clientesPorUbicacion(by), fetch: () => api.clientesPorUbicacion(by) };
  });
}

export function injectEvolucionCartera(meses: () => number) {
  const api = inject(DashboardApi);
  return injectBlock(() => {
    const n = meses();
    return { key: dashboardKeys.evolucionCartera(n), fetch: () => api.evolucionCartera(n) };
  });
}

export function injectInstalacionesMes() {
  const api = inject(DashboardApi);
  return injectBlock(() => ({ key: dashboardKeys.instalacionesMes(), fetch: () => api.instalacionesMes() }));
}

export function injectInstalacionesHistoricas() {
  const api = inject(DashboardApi);
  return injectBlock(() => ({
    key: dashboardKeys.instalacionesHistoricas(),
    fetch: () => api.instalacionesHistoricas(),
  }));
}

/** Un rango propio sin las dos fechas todavía no se pide (respondería 400). */
export function injectActividadTickets(query: () => ActividadTicketsQuery) {
  const api = inject(DashboardApi);
  return injectBlock(() => {
    const q = query();
    return {
      key: dashboardKeys.actividadTickets(q),
      fetch: () => api.actividadTickets(q),
      enabled: q.preset !== 'CUSTOM' || (!!q.desde && !!q.hasta),
    };
  });
}

export function injectPanelTecnico() {
  const api = inject(DashboardApi);
  return injectBlock(() => ({ key: dashboardKeys.panelTecnico(), fetch: () => api.panelTecnico() }));
}
