import { inject } from '@angular/core';
import { QueryClient, injectMutation, injectQuery, keepPreviousData } from '@tanstack/angular-query';
import { lastValueFrom } from 'rxjs';
import { ZonasFacturacionApi } from './zonas.api';
import type { CorteBody, ZonaBody, ZonaCambios, ZonasQuery } from './zonas.models';

export const zonasKeys = {
  todas: ['zonas-facturacion'] as const,
  lista: (query: ZonasQuery) => ['zonas-facturacion', 'lista', query] as const,
  detalle: (id: number) => ['zonas-facturacion', 'detalle', id] as const,
};

export function injectZonasList(query: () => ZonasQuery) {
  const api = inject(ZonasFacturacionApi);
  return injectQuery(() => ({
    queryKey: zonasKeys.lista(query()),
    queryFn: () => lastValueFrom(api.listar(query())),
    placeholderData: keepPreviousData,
  }));
}

export function injectZona(id: () => number) {
  const api = inject(ZonasFacturacionApi);
  return injectQuery(() => ({ queryKey: zonasKeys.detalle(id()), queryFn: () => lastValueFrom(api.obtener(id())) }));
}

/** Al terminar, bien o mal, se vuelve a pedir: un rechazo suele ser porque ya cambió. */
function injectZonaMutation<T, R>(mutationFn: (api: ZonasFacturacionApi, input: T) => Promise<R>) {
  const api = inject(ZonasFacturacionApi);
  const client = inject(QueryClient);
  return injectMutation(() => ({
    mutationFn: (input: T) => mutationFn(api, input),
    onSettled: () => client.invalidateQueries({ queryKey: zonasKeys.todas }),
  }));
}

export function injectCrearZona() {
  return injectZonaMutation((api, body: ZonaBody) => lastValueFrom(api.crear(body)));
}

export function injectActualizarZona() {
  return injectZonaMutation((api, { id, cambios }: { id: number; cambios: ZonaCambios }) =>
    lastValueFrom(api.actualizar(id, cambios)),
  );
}

export function injectConfigurarCorte() {
  return injectZonaMutation((api, { id, body }: { id: number; body: CorteBody }) =>
    lastValueFrom(api.configurarCorte(id, body)),
  );
}

export function injectEliminarZona() {
  return injectZonaMutation((api, id: number) => lastValueFrom(api.eliminar(id)));
}
