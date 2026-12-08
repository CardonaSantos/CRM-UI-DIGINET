import { inject } from '@angular/core';
import { CLIENTES_KEY } from '@nova/core/facturacion';
import { QueryClient, injectMutation, injectQuery, keepPreviousData } from '@tanstack/angular-query';
import { lastValueFrom } from 'rxjs';
import { OperacionesApi } from './operaciones.api';
import type { AccionCuenta, OperacionesFiltros, OperacionesQuery, Solicitud } from './operaciones.models';

/** Mientras el router trabaja se vuelve a preguntar. */
export const CADA_EN_CURSO = 5000;

export const operacionesKeys = {
  all: ['pppoe', 'operaciones'] as const,
  lista: (query: OperacionesQuery) => [...operacionesKeys.all, 'lista', query] as const,
  contadores: (filtros: OperacionesFiltros) => [...operacionesKeys.all, 'contadores', filtros] as const,
  detalle: (id: number) => [...operacionesKeys.all, 'detalle', id] as const,
};

export const enCurso = (estado: string | undefined) => estado === 'PENDIENTE' || estado === 'AUTORIZADA' || estado === 'EJECUTANDO';

export function injectOperacionesList(query: () => OperacionesQuery) {
  const api = inject(OperacionesApi);
  return injectQuery(() => ({
    queryKey: operacionesKeys.lista(query()),
    queryFn: () => lastValueFrom(api.lista(query())),
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: true,
  }));
}

export function injectOperacionesContadores(filtros: () => OperacionesFiltros) {
  const api = inject(OperacionesApi);
  return injectQuery(() => ({
    queryKey: operacionesKeys.contadores(filtros()),
    queryFn: () => lastValueFrom(api.contadores(filtros())),
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: true,
  }));
}

export function injectOperacion(id: () => number) {
  const api = inject(OperacionesApi);
  return injectQuery(() => ({
    queryKey: operacionesKeys.detalle(id()),
    queryFn: () => lastValueFrom(api.detalle(id())),
    refetchOnWindowFocus: true,
    refetchInterval: (q) => (enCurso(q.state.data?.estado) ? CADA_EN_CURSO : false),
  }));
}

/** Bien o mal, cambian la cuenta, sus operaciones, la bitácora y el cliente. */
function injectCambio<T, R>(mutationFn: (api: OperacionesApi, input: T) => Promise<R>) {
  const api = inject(OperacionesApi);
  const client = inject(QueryClient);
  return injectMutation(() => ({
    mutationFn: (input: T) => mutationFn(api, input),
    // La solicitud lleva la contraseña: no se guarda.
    gcTime: 0,
    onSettled: () => {
      void client.invalidateQueries({ queryKey: ['pppoe'] });
      void client.invalidateQueries({ queryKey: CLIENTES_KEY });
    },
  }));
}

export function injectAccionDeCuenta() {
  return injectCambio((api, { cuentaId, accion, solicitud }: { cuentaId: number; accion: AccionCuenta; solicitud: Solicitud }) =>
    lastValueFrom(api.accionDeCuenta(cuentaId, accion, solicitud)),
  );
}

export function injectReintentar() {
  return injectCambio((api, { operacionId, solicitud }: { operacionId: number; solicitud: Solicitud }) => lastValueFrom(api.reintentar(operacionId, solicitud)));
}

export function injectRecuperar() {
  return injectCambio((api, operacionId: number) => lastValueFrom(api.recuperar(operacionId)));
}

export function injectCancelarOperacion() {
  return injectCambio((api, { operacionId, motivo }: { operacionId: number; motivo: string }) => lastValueFrom(api.cancelar(operacionId, motivo)));
}
