import { inject } from '@angular/core';
import { CLIENTES_KEY } from '@nova/core/facturacion';
import { QueryClient, injectMutation, injectQuery, keepPreviousData } from '@tanstack/angular-query';
import { lastValueFrom } from 'rxjs';
import { CobranzaApi } from './cobranza.api';
import type { CasosFiltros, CasosQuery } from './cobranza.models';
import type { LotesFiltros, LotesQuery } from './lotes.models';

export const cobranzaKeys = {
  all: ['cobranza'] as const,
  casos: (query: CasosQuery) => [...cobranzaKeys.all, 'casos', query] as const,
  contadoresCasos: (filtros: CasosFiltros) => [...cobranzaKeys.all, 'casos-contadores', filtros] as const,
  caso: (id: number) => [...cobranzaKeys.all, 'caso', id] as const,
  lotes: (query: LotesQuery) => [...cobranzaKeys.all, 'lotes', query] as const,
  contadoresLotes: (filtros: LotesFiltros) => [...cobranzaKeys.all, 'lotes-contadores', filtros] as const,
  lote: (id: number) => [...cobranzaKeys.all, 'lote', id] as const,
};

export function injectCasosList(query: () => CasosQuery) {
  const api = inject(CobranzaApi);
  return injectQuery(() => ({
    queryKey: cobranzaKeys.casos(query()),
    queryFn: () => lastValueFrom(api.casos(query())),
    placeholderData: keepPreviousData,
    // La jornada abre y cierra casos sin avisar uno por uno.
    refetchOnWindowFocus: true,
  }));
}

export function injectCasosContadores(filtros: () => CasosFiltros) {
  const api = inject(CobranzaApi);
  return injectQuery(() => ({
    queryKey: cobranzaKeys.contadoresCasos(filtros()),
    queryFn: () => lastValueFrom(api.contadoresCasos(filtros())),
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: true,
  }));
}

export function injectCaso(id: () => number) {
  const api = inject(CobranzaApi);
  return injectQuery(() => ({
    queryKey: cobranzaKeys.caso(id()),
    queryFn: () => lastValueFrom(api.caso(id())),
    refetchOnWindowFocus: true,
  }));
}

export function injectLotesList(query: () => LotesQuery) {
  const api = inject(CobranzaApi);
  return injectQuery(() => ({
    queryKey: cobranzaKeys.lotes(query()),
    queryFn: () => lastValueFrom(api.lotes(query())),
    placeholderData: keepPreviousData,
    // La jornada ejecuta los lotes aprobados sin avisar cliente por cliente.
    refetchOnWindowFocus: true,
  }));
}

export function injectLotesContadores(filtros: () => LotesFiltros) {
  const api = inject(CobranzaApi);
  return injectQuery(() => ({
    queryKey: cobranzaKeys.contadoresLotes(filtros()),
    queryFn: () => lastValueFrom(api.contadoresLotes(filtros())),
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: true,
  }));
}

export function injectLote(id: () => number) {
  const api = inject(CobranzaApi);
  return injectQuery(() => ({
    queryKey: cobranzaKeys.lote(id()),
    queryFn: () => lastValueFrom(api.lote(id())),
    refetchOnWindowFocus: true,
  }));
}

/** Bien o mal se vuelve a pedir: un rechazo suele ser porque el caso o el lote ya cambiaron. */
function injectAccion<T>(mutationFn: (api: CobranzaApi, input: T) => Promise<unknown>) {
  const api = inject(CobranzaApi);
  const client = inject(QueryClient);
  return injectMutation(() => ({
    mutationFn: (input: T) => mutationFn(api, input),
    onSettled: () => Promise.all([cobranzaKeys.all, CLIENTES_KEY].map((queryKey) => client.invalidateQueries({ queryKey }))),
  }));
}

export function injectCancelarCaso() {
  return injectAccion((api, { id, motivo }: { id: number; motivo: string }) => lastValueFrom(api.cancelarCaso(id, motivo)));
}

export function injectAprobarLote() {
  return injectAccion((api, { id, contrasenaActual }: { id: number; contrasenaActual: string }) => lastValueFrom(api.aprobarLote(id, contrasenaActual)));
}

export function injectCancelarLote() {
  return injectAccion((api, { id, motivo }: { id: number; motivo: string }) => lastValueFrom(api.cancelarLote(id, motivo)));
}

export function injectExcluirRenglon() {
  return injectAccion((api, r: { loteId: number; renglonId: number; motivo: string }) => lastValueFrom(api.excluirRenglon(r.loteId, r.renglonId, r.motivo)));
}

export function injectReintentarRenglon() {
  return injectAccion((api, r: { loteId: number; renglonId: number; contrasenaActual: string }) =>
    lastValueFrom(api.reintentarRenglon(r.loteId, r.renglonId, r.contrasenaActual)),
  );
}
