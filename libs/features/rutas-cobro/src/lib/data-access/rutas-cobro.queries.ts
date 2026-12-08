import { inject } from '@angular/core';
import { CLIENTES_KEY, FACTURAS_KEY } from '@nova/core/facturacion';
import { MAX_PAGE_SIZE, downloadBlob, toDayString } from '@nova/shared/util';
import { QueryClient, injectMutation, injectQuery, keepPreviousData } from '@tanstack/angular-query';
import { lastValueFrom } from 'rxjs';
import { RutasCobroApi } from './rutas-cobro.api';
import type { ClienteParaRuta, ClientesParaRutaQuery, CobroDeRuta, PagosDeRutaQuery, RutaBody, RutaCambios, RutasContadoresQuery, RutasQuery } from './rutas-cobro.models';

export const rutasCobroKeys = {
  all: ['rutas-cobro'] as const,
  list: (query: RutasQuery) => [...rutasCobroKeys.all, 'lista', query] as const,
  contadores: (query: RutasContadoresQuery) => [...rutasCobroKeys.all, 'contadores', query] as const,
  detalle: (id: number) => [...rutasCobroKeys.all, 'detalle', id] as const,
  pagos: (id: number, query: PagosDeRutaQuery) => [...rutasCobroKeys.all, 'pagos', id, query] as const,
  clientes: (query: ClientesParaRutaQuery) => [...rutasCobroKeys.all, 'clientes', query] as const,
  asignadas: () => [...rutasCobroKeys.all, 'asignadas'] as const,
  enCobro: (id: number) => [...rutasCobroKeys.all, 'en-cobro', id] as const,
};

export function injectRutasList(query: () => RutasQuery) {
  const api = inject(RutasCobroApi);
  return injectQuery(() => ({
    queryKey: rutasCobroKeys.list(query()),
    queryFn: () => lastValueFrom(api.list(query())),
    placeholderData: keepPreviousData,
    // El aviso en vivo solo llega a oficina: los demás se ponen al día al volver.
    refetchOnWindowFocus: true,
  }));
}

export function injectRutasContadores(query: () => RutasContadoresQuery) {
  const api = inject(RutasCobroApi);
  return injectQuery(() => ({
    queryKey: rutasCobroKeys.contadores(query()),
    queryFn: () => lastValueFrom(api.contadores(query())),
    placeholderData: keepPreviousData,
  }));
}

export function injectRutaDetalle(id: () => number) {
  const api = inject(RutasCobroApi);
  return injectQuery(() => ({
    queryKey: rutasCobroKeys.detalle(id()),
    queryFn: () => lastValueFrom(api.detalle(id())),
    retry: false,
    refetchOnWindowFocus: true,
  }));
}

export function injectRutaPagos(id: () => number, query: () => PagosDeRutaQuery) {
  const api = inject(RutasCobroApi);
  return injectQuery(() => ({
    queryKey: rutasCobroKeys.pagos(id(), query()),
    queryFn: () => lastValueFrom(api.pagos(id(), query())),
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: true,
  }));
}

export function injectExportarRuta() {
  const api = inject(RutasCobroApi);
  return injectMutation(() => ({
    mutationFn: (id: number) => lastValueFrom(api.excel(id)),
    onSuccess: (libro, id) => downloadBlob(libro, `ruta_${id}_${toDayString(new Date())}.xlsx`),
  }));
}

/** Cerrar o reabrir. Al terminar, bien o mal, se vuelve a pedir: un rechazo suele ser porque ya cambió. */
export function injectCambiarRuta() {
  const api = inject(RutasCobroApi);
  const client = inject(QueryClient);
  return injectMutation(() => ({
    mutationFn: ({ id, cerrar }: { id: number; cerrar: boolean }) => lastValueFrom(cerrar ? api.cerrar(id) : api.cambiarEstado(id, 'ASIGNADA')),
    onSettled: () => client.invalidateQueries({ queryKey: rutasCobroKeys.all }),
  }));
}

/** Una ruta eliminada ya no se vuelve a pedir: su detalle respondería 404. */
export function injectEliminarRuta() {
  const api = inject(RutasCobroApi);
  const client = inject(QueryClient);
  return injectMutation(() => ({
    mutationFn: (id: number) => lastValueFrom(api.eliminar(id)),
    onSuccess: (_, id) => {
      const eliminada = JSON.stringify(rutasCobroKeys.detalle(id));
      void client.invalidateQueries({ queryKey: rutasCobroKeys.detalle(id), refetchType: 'none' });
      return client.invalidateQueries({ queryKey: rutasCobroKeys.all, predicate: (q) => JSON.stringify(q.queryKey) !== eliminada });
    },
    onError: () => client.invalidateQueries({ queryKey: rutasCobroKeys.all }),
  }));
}

export function injectClientesParaRuta(query: () => ClientesParaRutaQuery) {
  const api = inject(RutasCobroApi);
  return injectQuery(() => ({
    queryKey: rutasCobroKeys.clientes(query()),
    queryFn: () => lastValueFrom(api.clientesParaRuta(query())),
    placeholderData: keepPreviousData,
  }));
}

/** Todo lo que coincide con los filtros, página por página, para agregarlo de una vez. */
export function injectTodosParaRuta() {
  const api = inject(RutasCobroApi);
  return injectMutation(() => ({
    mutationFn: async (query: ClientesParaRutaQuery) => {
      const todos: ClienteParaRuta[] = [];
      let paginas = 1;
      for (let page = 1; page <= paginas; page++) {
        const { data, meta } = await lastValueFrom(api.clientesParaRuta({ ...query, page, limit: MAX_PAGE_SIZE }));
        todos.push(...data);
        paginas = meta.totalPages;
      }
      return todos;
    },
  }));
}

function injectGuardado<T, R>(mutationFn: (api: RutasCobroApi, input: T) => Promise<R>) {
  const api = inject(RutasCobroApi);
  const client = inject(QueryClient);
  return injectMutation(() => ({
    mutationFn: (input: T) => mutationFn(api, input),
    onSettled: () => client.invalidateQueries({ queryKey: rutasCobroKeys.all }),
  }));
}

export function injectCrearRuta() {
  return injectGuardado((api, body: RutaBody) => lastValueFrom(api.crear(body)));
}

export function injectActualizarRuta() {
  return injectGuardado((api, { id, cambios }: { id: number; cambios: RutaCambios }) => lastValueFrom(api.actualizar(id, cambios)));
}

export function injectRutasAsignadas() {
  const api = inject(RutasCobroApi);
  return injectQuery(() => ({
    queryKey: rutasCobroKeys.asignadas(),
    queryFn: () => lastValueFrom(api.asignadas()),
    refetchOnWindowFocus: true,
  }));
}

export function injectRutaEnCobro(id: () => number) {
  const api = inject(RutasCobroApi);
  return injectQuery(() => ({
    queryKey: rutasCobroKeys.enCobro(id()),
    queryFn: () => lastValueFrom(api.enCobro(id())),
    retry: false,
    refetchOnWindowFocus: true,
  }));
}

/** Bien o mal, se vuelve a pedir todo: tras un fallo, el saldo dice si el pago entró. */
export function injectCobrar() {
  const api = inject(RutasCobroApi);
  const client = inject(QueryClient);
  return injectMutation(() => ({
    mutationFn: (cobro: CobroDeRuta) => lastValueFrom(api.cobrar(cobro)),
    onSettled: () => Promise.all([rutasCobroKeys.all, FACTURAS_KEY, CLIENTES_KEY].map((queryKey) => client.invalidateQueries({ queryKey }))),
  }));
}
