import { inject } from '@angular/core';
import { QueryClient, injectMutation, injectQuery, keepPreviousData } from '@tanstack/angular-query';
import { lastValueFrom } from 'rxjs';
import { SectoresApi } from './sectores.api';
import type { SectorBody, SectoresQuery } from './sectores.models';

export const sectoresKeys = {
  all: ['sectores'] as const,
  list: (query: SectoresQuery) => [...sectoresKeys.all, 'list', query] as const,
};

export function injectSectoresList(query: () => SectoresQuery) {
  const api = inject(SectoresApi);
  return injectQuery(() => ({
    queryKey: sectoresKeys.list(query()),
    queryFn: () => lastValueFrom(api.list(query())),
    placeholderData: keepPreviousData,
  }));
}

/**
 * Al terminar, bien o mal, se vuelve a pedir la lista: un rechazo suele ser
 * porque la fila ya cambió (le asignaron clientes, la eliminaron).
 */
function injectSectorMutation<T, R>(mutationFn: (api: SectoresApi, input: T) => Promise<R>) {
  const api = inject(SectoresApi);
  const client = inject(QueryClient);
  return injectMutation(() => ({
    mutationFn: (input: T) => mutationFn(api, input),
    onSettled: () => client.invalidateQueries({ queryKey: sectoresKeys.all }),
  }));
}

export function injectCrearSector() {
  return injectSectorMutation((api, body: SectorBody) => lastValueFrom(api.create(body)));
}

export function injectActualizarSector() {
  return injectSectorMutation((api, { id, cambios }: { id: number; cambios: Partial<SectorBody> }) =>
    lastValueFrom(api.update(id, cambios)),
  );
}

export function injectEliminarSector() {
  return injectSectorMutation((api, id: number) => lastValueFrom(api.remove(id)));
}
