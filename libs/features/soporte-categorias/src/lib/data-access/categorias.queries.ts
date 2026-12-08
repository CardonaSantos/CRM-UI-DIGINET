import { inject } from '@angular/core';
import { QueryClient, injectMutation, injectQuery, keepPreviousData } from '@tanstack/angular-query';
import { lastValueFrom } from 'rxjs';
import { CategoriasApi } from './categorias.api';
import type { CategoriasQuery, EtiquetaBody, SolucionBody } from './categorias.models';

export const categoriasKeys = {
  etiquetas: ['soporte-categorias', 'etiquetas'] as const,
  soluciones: ['soporte-categorias', 'soluciones'] as const,
};

export function injectEtiquetasList(query: () => CategoriasQuery) {
  const api = inject(CategoriasApi);
  return injectQuery(() => ({
    queryKey: [...categoriasKeys.etiquetas, query()],
    queryFn: () => lastValueFrom(api.etiquetas.list(query())),
    placeholderData: keepPreviousData,
  }));
}

export function injectSolucionesList(query: () => CategoriasQuery) {
  const api = inject(CategoriasApi);
  return injectQuery(() => ({
    queryKey: [...categoriasKeys.soluciones, query()],
    queryFn: () => lastValueFrom(api.soluciones.list(query())),
    placeholderData: keepPreviousData,
  }));
}

/** Al terminar, bien o mal, se vuelve a pedir la lista: un rechazo suele ser porque ya cambió. */
function injectCategoriaMutation<T, R>(queryKey: readonly string[], mutationFn: (api: CategoriasApi, input: T) => Promise<R>) {
  const api = inject(CategoriasApi);
  const client = inject(QueryClient);
  return injectMutation(() => ({
    mutationFn: (input: T) => mutationFn(api, input),
    onSettled: () => client.invalidateQueries({ queryKey }),
  }));
}

export function injectCrearEtiqueta() {
  return injectCategoriaMutation(categoriasKeys.etiquetas, (api, body: EtiquetaBody) =>
    lastValueFrom(api.etiquetas.create(body)),
  );
}

export function injectActualizarEtiqueta() {
  return injectCategoriaMutation(categoriasKeys.etiquetas, (api, { id, cambios }: { id: number; cambios: EtiquetaBody }) =>
    lastValueFrom(api.etiquetas.update(id, cambios)),
  );
}

export function injectEliminarEtiqueta() {
  return injectCategoriaMutation(categoriasKeys.etiquetas, (api, id: number) => lastValueFrom(api.etiquetas.remove(id)));
}

export function injectCrearSolucion() {
  return injectCategoriaMutation(categoriasKeys.soluciones, (api, body: SolucionBody) =>
    lastValueFrom(api.soluciones.create(body)),
  );
}

export function injectActualizarSolucion() {
  return injectCategoriaMutation(
    categoriasKeys.soluciones,
    (api, { id, cambios }: { id: number; cambios: Partial<SolucionBody> }) => lastValueFrom(api.soluciones.update(id, cambios)),
  );
}

export function injectEliminarSolucion() {
  return injectCategoriaMutation(categoriasKeys.soluciones, (api, id: number) => lastValueFrom(api.soluciones.remove(id)));
}
