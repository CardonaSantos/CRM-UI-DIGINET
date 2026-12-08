import { DestroyRef, inject } from '@angular/core';
import { AppToast } from '@nova/app';
import { RealtimeService } from '@nova/core/realtime';
import { QueryClient, injectMutation, injectQuery, keepPreviousData } from '@tanstack/angular-query';
import { type Observable, lastValueFrom } from 'rxjs';
import { NotificacionesApi } from './notificaciones.api';
import type { NotificacionesQuery } from './notificaciones.models';

export const notificacionesKeys = {
  all: ['notificaciones'] as const,
  lista: (query: NotificacionesQuery) => [...notificacionesKeys.all, 'lista', query] as const,
  contador: () => [...notificacionesKeys.all, 'contador'] as const,
};

export function injectNotificaciones(query: () => NotificacionesQuery, enabled: () => boolean = () => true) {
  const api = inject(NotificacionesApi);
  return injectQuery(() => ({
    queryKey: notificacionesKeys.lista(query()),
    queryFn: () => lastValueFrom(api.lista(query())),
    placeholderData: keepPreviousData,
    enabled: enabled(),
    refetchOnWindowFocus: true,
  }));
}

/** Cuántas hay sin leer. El socket lo mantiene al día; la consulta cada 5 minutos cubre un socket caído. */
export function injectNoLeidas() {
  const api = inject(NotificacionesApi);
  return injectQuery(() => ({
    queryKey: notificacionesKeys.contador(),
    queryFn: async () => (await lastValueFrom(api.contadores())).noLeidas,
    refetchInterval: 5 * 60_000,
    refetchOnWindowFocus: true,
  }));
}

/**
 * Una notificación nueva solo invalida: contador y listas vuelven a pedirse. Si es de las que piden atención
 * (alerta, error o crítica) avisa con un toast. Se llama una vez, desde la campana, que siempre está en pantalla.
 */
export function injectNotificacionesEnVivo() {
  const realtime = inject(RealtimeService);
  const client = inject(QueryClient);
  const toast = inject(AppToast);
  const recargar = () => void client.invalidateQueries({ queryKey: notificacionesKeys.all });
  const stop = [
    realtime.on('notificacion:creada', (n) => {
      recargar();
      const titulo = n.titulo ?? 'Notificación nueva';
      if (n.severidad === 'ALERTA') toast.warning(titulo, n.mensaje);
      else if (n.severidad === 'ERROR' || n.severidad === 'CRITICA') toast.error(titulo, n.mensaje);
    }),
    realtime.onReconnect(recargar),
  ];
  inject(DestroyRef).onDestroy(() => stop.forEach((off) => off()));
}

function inyectarMutacion<TArg, TRes>(llamada: (api: NotificacionesApi, arg: TArg) => Observable<TRes>) {
  const api = inject(NotificacionesApi);
  const client = inject(QueryClient);
  return injectMutation(() => ({
    mutationFn: (arg: TArg) => lastValueFrom(llamada(api, arg)),
    onSuccess: () => client.invalidateQueries({ queryKey: notificacionesKeys.all }),
  }));
}

export const injectLeerNotificacion = () => inyectarMutacion<number, { notificacionId: number }>((api, id) => api.leer(id));
export const injectLeerTodas = () => inyectarMutacion<void, { marcadas: number }>((api) => api.leerTodas());
export const injectDescartarNotificacion = () => inyectarMutacion<number, { notificacionId: number }>((api, id) => api.descartar(id));
export const injectDescartarTodas = () => inyectarMutacion<void, { descartadas: number }>((api) => api.descartarTodas());
