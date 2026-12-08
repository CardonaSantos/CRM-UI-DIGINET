import { inject } from '@angular/core';
import { QueryClient, injectMutation, injectQuery, keepPreviousData } from '@tanstack/angular-query';
import { lastValueFrom } from 'rxjs';
import { SoporteMetasApi } from './soporte-metas.api';
import type { CambiosMeta, CrearMeta, MetasQuery } from './soporte-metas.models';

export const soporteMetasKeys = {
  all: ['soporte-metas'] as const,
  list: (query: MetasQuery) => [...soporteMetasKeys.all, 'lista', query] as const,
  contadores: (query: MetasQuery) => [...soporteMetasKeys.all, 'contadores', query] as const,
  detalle: (id: number) => [...soporteMetasKeys.all, 'detalle', id] as const,
};

export function injectMetasList(query: () => MetasQuery) {
  const api = inject(SoporteMetasApi);
  return injectQuery(() => ({
    queryKey: soporteMetasKeys.list(query()),
    queryFn: () => lastValueFrom(api.list(query())),
    placeholderData: keepPreviousData,
    // El avance cambia con los tickets y no todos los roles reciben el aviso en vivo.
    refetchOnWindowFocus: true,
  }));
}

export function injectMetasContadores(query: () => MetasQuery) {
  const api = inject(SoporteMetasApi);
  return injectQuery(() => ({
    queryKey: soporteMetasKeys.contadores(query()),
    queryFn: () => lastValueFrom(api.contadores(query())),
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: true,
  }));
}

export function injectMeta(id: () => number) {
  const api = inject(SoporteMetasApi);
  return injectQuery(() => ({
    queryKey: soporteMetasKeys.detalle(id()),
    queryFn: () => lastValueFrom(api.detalle(id())),
    refetchOnWindowFocus: true,
  }));
}

/** Al terminar, bien o mal, se vuelve a pedir: un rechazo suele ser porque ya cambió. */
function injectMetaMutation<T, R>(mutationFn: (api: SoporteMetasApi, input: T) => Promise<R>) {
  const api = inject(SoporteMetasApi);
  const client = inject(QueryClient);
  return injectMutation(() => ({
    mutationFn: (input: T) => mutationFn(api, input),
    onSettled: () => client.invalidateQueries({ queryKey: soporteMetasKeys.all }),
  }));
}

export const injectCrearMeta = () => injectMetaMutation((api, body: CrearMeta) => lastValueFrom(api.crear(body)));

export const injectActualizarMeta = () =>
  injectMetaMutation((api, v: { id: number; cambios: CambiosMeta }) => lastValueFrom(api.actualizar(v.id, v.cambios)));

export const injectCancelarMeta = () => injectMetaMutation((api, id: number) => lastValueFrom(api.cancelar(id)));
