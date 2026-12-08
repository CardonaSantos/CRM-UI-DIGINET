import { inject } from '@angular/core';
import {
  QueryClient,
  injectMutation,
  injectQuery,
  keepPreviousData,
} from '@tanstack/angular-query';
import { lastValueFrom } from 'rxjs';
import { PlantillasContratoApi } from './contratos.api';
import type { PlantillaBody, PlantillasQuery } from './contratos.models';

export const plantillasKeys = {
  all: ['contrato-plantillas'] as const,
  listas: () => [...plantillasKeys.all, 'lista'] as const,
  lista: (query: PlantillasQuery) =>
    [...plantillasKeys.listas(), query] as const,
  detalle: (id: number) => [...plantillasKeys.all, 'detalle', id] as const,
};

export function injectPlantillas(query: () => PlantillasQuery) {
  const api = inject(PlantillasContratoApi);
  return injectQuery(() => ({
    queryKey: plantillasKeys.lista(query()),
    queryFn: () => lastValueFrom(api.lista(query())),
    placeholderData: keepPreviousData,
  }));
}

/** `null`: nada que pedir (alta sin copiar). */
export function injectPlantilla(id: () => number | null) {
  const api = inject(PlantillasContratoApi);
  return injectQuery(() => {
    const actual = id();
    return {
      queryKey: plantillasKeys.detalle(actual ?? 0),
      queryFn: () => lastValueFrom(api.detalle(actual ?? 0)),
      enabled: actual !== null,
    };
  });
}

/** Sin caché: lo que se imprime es lo que el servidor arma en ese momento. */
export function injectDocumentoContrato(
  instalacionId: () => number,
  plantillaId: () => number | null,
) {
  const api = inject(PlantillasContratoApi);
  return injectQuery(() => {
    const instalacion = instalacionId();
    const plantilla = plantillaId();
    return {
      queryKey: [...plantillasKeys.all, 'documento', instalacion, plantilla],
      queryFn: () => lastValueFrom(api.documento(instalacion, plantilla ?? 0)),
      enabled: plantilla !== null,
      gcTime: 0,
    };
  });
}

export function injectCrearPlantilla() {
  const api = inject(PlantillasContratoApi);
  const client = inject(QueryClient);
  return injectMutation(() => ({
    mutationFn: (body: PlantillaBody) => lastValueFrom(api.crear(body)),
    onSuccess: () =>
      client.invalidateQueries({ queryKey: plantillasKeys.listas() }),
  }));
}

export function injectEditarPlantilla() {
  const api = inject(PlantillasContratoApi);
  const client = inject(QueryClient);
  return injectMutation(() => ({
    mutationFn: ({
      id,
      cambios,
    }: {
      id: number;
      cambios: Partial<PlantillaBody>;
    }) => lastValueFrom(api.editar(id, cambios)),
    onSettled: () => client.invalidateQueries({ queryKey: plantillasKeys.all }),
  }));
}

/** El detalle borrado no se vuelve a pedir: respondería 404 mientras la página se va. */
export function injectEliminarPlantilla() {
  const api = inject(PlantillasContratoApi);
  const client = inject(QueryClient);
  return injectMutation(() => ({
    mutationFn: (id: number) => lastValueFrom(api.eliminar(id)),
    onSuccess: () =>
      client.invalidateQueries({ queryKey: plantillasKeys.listas() }),
  }));
}
