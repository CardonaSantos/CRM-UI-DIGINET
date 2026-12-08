import { inject } from '@angular/core';
import { QueryClient, injectInfiniteQuery, injectMutation, injectQuery, keepPreviousData } from '@tanstack/angular-query';
import { lastValueFrom } from 'rxjs';
import type { ActualizarTicket, CrearTicket, MoverTicket, TicketsQuery } from './ticket.models';
import { TicketsApi } from './tickets.api';

export const ticketsKeys = {
  all: ['tickets'] as const,
  list: (query: TicketsQuery) => [...ticketsKeys.all, 'list', query] as const,
  contadores: (query: TicketsQuery) => [...ticketsKeys.all, 'contadores', query] as const,
  opciones: () => [...ticketsKeys.all, 'opciones'] as const,
  detalle: (id: number) => [...ticketsKeys.all, 'detalle', id] as const,
  actividad: (id: number) => [...ticketsKeys.all, 'actividad', id] as const,
  resumenMetricas: (mes?: string) => [...ticketsKeys.all, 'metricas', mes ?? 'actual'] as const,
  resueltosPorDia: (mes?: string) => [...ticketsKeys.all, 'metricas-dia', mes ?? 'actual'] as const,
};

export function injectTicketsList(query: () => TicketsQuery) {
  const api = inject(TicketsApi);
  return injectQuery(() => ({
    queryKey: ticketsKeys.list(query()),
    queryFn: () => lastValueFrom(api.list(query())),
    placeholderData: keepPreviousData,
    // No todos los roles reciben el evento en vivo: se refresca al volver.
    refetchOnWindowFocus: true,
  }));
}

export function injectTicketsContadores(query: () => TicketsQuery) {
  const api = inject(TicketsApi);
  return injectQuery(() => ({
    queryKey: ticketsKeys.contadores(query()),
    queryFn: () => lastValueFrom(api.contadores(query())),
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: true,
  }));
}

/** Técnicos, sectores, etiquetas y soluciones para filtros y formularios. */
export function injectTicketsOpciones() {
  const api = inject(TicketsApi);
  return injectQuery(() => ({
    queryKey: ticketsKeys.opciones(),
    queryFn: () => lastValueFrom(api.opciones()),
    staleTime: 5 * 60_000,
  }));
}

export function injectTicketDetalle(id: () => number) {
  const api = inject(TicketsApi);
  return injectQuery(() => ({
    queryKey: ticketsKeys.detalle(id()),
    queryFn: () => lastValueFrom(api.detalle(id())),
    refetchOnWindowFocus: true,
  }));
}

/**
 * La actividad de un ticket, de lo más reciente hacia atrás: `fetchNextPage` trae lo anterior.
 * `lineas` la entrega del más antiguo al más nuevo, como una conversación.
 */
export function injectTicketActividad(id: () => number | null, activo: () => boolean = () => true) {
  const api = inject(TicketsApi);
  return injectInfiniteQuery(() => ({
    queryKey: ticketsKeys.actividad(id() ?? 0),
    queryFn: ({ pageParam }) => lastValueFrom(api.actividad(id()!, pageParam)),
    initialPageParam: 1,
    getNextPageParam: ({ meta }) => (meta.page < meta.totalPages ? meta.page + 1 : undefined),
    enabled: activo() && id() !== null,
    refetchOnWindowFocus: true,
    select: ({ pages }) => {
      // Si entra algo nuevo, una fila puede repetirse entre dos páginas.
      const vistas = new Map(pages.flatMap((p) => p.data).map((a) => [a.tipo + a.id, a]));
      return { lineas: [...vistas.values()].reverse(), total: pages[0]?.meta.total ?? 0 };
    },
  }));
}

/** Todo cambio sobre tickets: al terminar, bien o mal, se vuelve a pedir lo que se esté viendo. */
function injectTicketMutation<T, R>(mutationFn: (api: TicketsApi, input: T) => Promise<R>) {
  const api = inject(TicketsApi);
  const client = inject(QueryClient);
  return injectMutation(() => ({
    mutationFn: (input: T) => mutationFn(api, input),
    onSettled: () => client.invalidateQueries({ queryKey: ticketsKeys.all }),
  }));
}

export const injectCrearTicket = () => injectTicketMutation((api, body: CrearTicket) => lastValueFrom(api.crear(body)));

export const injectActualizarTicket = () =>
  injectTicketMutation((api, v: { id: number; body: ActualizarTicket }) => lastValueFrom(api.actualizar(v.id, v.body)));

export const injectMoverTicket = () =>
  injectTicketMutation((api, v: { id: number; movimiento: MoverTicket }) => lastValueFrom(api.mover(v.id, v.movimiento)));

export const injectComentarTicket = () =>
  injectTicketMutation((api, v: { id: number; texto: string; imagenes: readonly File[] }) =>
    lastValueFrom(api.comentar(v.id, v.texto, v.imagenes)),
  );

export const injectEditarComentario = () =>
  injectTicketMutation((api, v: { id: number; comentarioId: number; texto: string }) =>
    lastValueFrom(api.editarComentario(v.id, v.comentarioId, v.texto)),
  );

export const injectEliminarComentario = () =>
  injectTicketMutation((api, v: { id: number; comentarioId: number }) => lastValueFrom(api.eliminarComentario(v.id, v.comentarioId)));

export const injectQuitarImagen = () =>
  injectTicketMutation((api, v: { id: number; comentarioId: number; imagenId: number }) =>
    lastValueFrom(api.quitarImagen(v.id, v.comentarioId, v.imagenId)),
  );

/** `mes` es `YYYY-MM`; sin él, el mes en curso. */
export function injectResumenMetricasTickets(mes: () => string | undefined = () => undefined) {
  const api = inject(TicketsApi);
  return injectQuery(() => ({
    queryKey: ticketsKeys.resumenMetricas(mes()),
    queryFn: () => lastValueFrom(api.resumenMetricas(mes())),
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: true,
  }));
}

export function injectResueltosPorDia(mes: () => string | undefined) {
  const api = inject(TicketsApi);
  return injectQuery(() => ({
    queryKey: ticketsKeys.resueltosPorDia(mes()),
    queryFn: () => lastValueFrom(api.resueltosPorDia(mes())),
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: true,
  }));
}
