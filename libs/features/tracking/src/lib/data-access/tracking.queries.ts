import { DestroyRef, inject } from '@angular/core';
import { RealtimeService } from '@nova/core/realtime';
import { QueryClient, injectQuery, keepPreviousData } from '@tanstack/angular-query';
import { lastValueFrom } from 'rxjs';
import { TrackingApi } from './tracking.api';
import { aplicarUbicacion } from '../ui/en-vivo-datos';
import type { JornadasQuery, PuntosQuery, TecnicoEnVivo } from './tracking.models';

export const trackingKeys = {
  all: ['tracking'] as const,
  jornadas: (query: JornadasQuery) =>
    [...trackingKeys.all, 'jornadas', query] as const,
  enVivo: () => [...trackingKeys.all, 'en-vivo'] as const,
  jornada: (id: number) => [...trackingKeys.all, 'jornada', id] as const,
  puntos: (id: number, query: PuntosQuery) =>
    [...trackingKeys.all, 'puntos', id, query] as const,
};

export function injectJornadas(query: () => JornadasQuery) {
  const api = inject(TrackingApi);
  return injectQuery(() => ({
    queryKey: trackingKeys.jornadas(query()),
    queryFn: () => lastValueFrom(api.jornadas(query())),
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: true,
  }));
}

export function injectJornada(id: () => number) {
  const api = inject(TrackingApi);
  return injectQuery(() => ({
    queryKey: trackingKeys.jornada(id()),
    queryFn: () => lastValueFrom(api.jornada(id())),
    refetchOnWindowFocus: true,
  }));
}

/** Se piden al abrir la pestaña, no con la jornada. */
export function injectPuntos(id: () => number, query: () => PuntosQuery) {
  const api = inject(TrackingApi);
  return injectQuery(() => ({
    queryKey: trackingKeys.puntos(id(), query()),
    queryFn: () => lastValueFrom(api.puntos(id(), query())),
    placeholderData: keepPreviousData,
  }));
}

/**
 * Los técnicos con su último punto. Un punto que llega por socket reemplaza la fila en la caché (el mapa solo mueve la
 * marca); un cambio de sesión, o volver a conectar, vuelve a pedir la lista. El minuto de respaldo cubre un socket caído.
 */
export function injectEnVivo() {
  const api = inject(TrackingApi);
  const client = inject(QueryClient);
  const realtime = inject(RealtimeService);
  const query = injectQuery(() => ({
    queryKey: trackingKeys.enVivo(),
    queryFn: () => lastValueFrom(api.enVivo()),
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
  }));
  const recargar = () => void client.invalidateQueries({ queryKey: trackingKeys.enVivo() });
  const stop = [
    realtime.on('tracking:ubicacion-actualizada', (t) =>
      client.setQueryData<TecnicoEnVivo[]>(trackingKeys.enVivo(), (lista) => (lista ? aplicarUbicacion(lista, t) : lista)),
    ),
    realtime.on('tracking:estado-cambiado', recargar),
    realtime.onReconnect(recargar),
  ];
  inject(DestroyRef).onDestroy(() => stop.forEach((off) => off()));
  return query;
}
