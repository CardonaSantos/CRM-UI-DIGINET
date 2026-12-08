import { inject } from '@angular/core';
import { QueryClient, injectMutation, injectQuery, keepPreviousData } from '@tanstack/angular-query';
import { opcionesKeys } from '@nova/core/catalogs';
import { lastValueFrom } from 'rxjs';
import { HomologacionesApi } from './homologaciones.api';
import type { HomologacionesQuery, NuevaHomologacion } from './homologaciones.models';

export const homologacionesKeys = {
  all: ['pppoe', 'homologaciones'] as const,
  lista: (query: HomologacionesQuery) => [...homologacionesKeys.all, query] as const,
};

export function injectHomologacionesList(query: () => HomologacionesQuery) {
  const api = inject(HomologacionesApi);
  return injectQuery(() => ({
    queryKey: homologacionesKeys.lista(query()),
    queryFn: () => lastValueFrom(api.lista(query())),
    placeholderData: keepPreviousData,
  }));
}

/** Al terminar, bien o mal, se vuelve a pedir la lista y el catálogo que usan los formularios. */
function injectCambio<T>(mutationFn: (api: HomologacionesApi, input: T) => Promise<unknown>) {
  const api = inject(HomologacionesApi);
  const client = inject(QueryClient);
  return injectMutation(() => ({
    mutationFn: (input: T) => mutationFn(api, input),
    onSettled: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: homologacionesKeys.all }),
        client.invalidateQueries({ queryKey: opcionesKeys.homologaciones() }),
      ]),
  }));
}

export function injectCrearHomologacion() {
  return injectCambio((api, body: NuevaHomologacion) => lastValueFrom(api.crear(body)));
}

export function injectCambiarCodigo() {
  return injectCambio((api, { id, codigoPerfil }: { id: number; codigoPerfil: string }) => lastValueFrom(api.cambiarCodigo(id, codigoPerfil)));
}

export function injectActivarHomologacion() {
  return injectCambio((api, { id, activo }: { id: number; activo: boolean }) => lastValueFrom(api.activar(id, activo)));
}
