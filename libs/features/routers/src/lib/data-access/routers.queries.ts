import { inject } from '@angular/core';
import { opcionesKeys } from '@nova/core/catalogs';
import {
  QueryClient,
  injectMutation,
  injectQuery,
} from '@tanstack/angular-query';
import { lastValueFrom } from 'rxjs';
import { RoutersApi } from './routers.api';
import type { RouterBody, RouterCambios } from './routers.models';

export const routersKeys = {
  all: ['routers'] as const,
  lista: () => [...routersKeys.all, 'lista'] as const,
  detalle: (id: number) => [...routersKeys.all, 'detalle', id] as const,
};

export function injectRouters() {
  const api = inject(RoutersApi);
  return injectQuery(() => ({
    queryKey: routersKeys.lista(),
    queryFn: () => lastValueFrom(api.lista()),
  }));
}

export function injectRouter(id: () => number) {
  const api = inject(RoutersApi);
  return injectQuery(() => ({
    queryKey: routersKeys.detalle(id()),
    queryFn: () => lastValueFrom(api.detalle(id())),
  }));
}

/** Los routers también se eligen en otras secciones. La contraseña no se guarda en caché. */
function injectCambio<T, R>(
  mutationFn: (api: RoutersApi, input: T) => Promise<R>,
) {
  const api = inject(RoutersApi);
  const client = inject(QueryClient);
  return injectMutation(() => ({
    mutationFn: (input: T) => mutationFn(api, input),
    gcTime: 0,
    onSettled: () => {
      void client.invalidateQueries({ queryKey: routersKeys.all });
      void client.invalidateQueries({ queryKey: opcionesKeys.routers() });
      void client.invalidateQueries({ queryKey: ['pppoe'] });
    },
  }));
}

export function injectCrearRouter() {
  return injectCambio((api, body: RouterBody) =>
    lastValueFrom(api.crear(body)),
  );
}

export function injectActualizarRouter() {
  return injectCambio(
    (
      api,
      {
        id,
        cambios,
        contrasenaActual,
      }: { id: number; cambios: RouterCambios; contrasenaActual?: string },
    ) => lastValueFrom(api.actualizar(id, cambios, contrasenaActual)),
  );
}

export function injectEstadoRouter() {
  return injectCambio(
    (api, { id, accion }: { id: number; accion: 'desactivar' | 'reactivar' }) =>
      lastValueFrom(api.cambiarEstado(id, accion)),
  );
}
