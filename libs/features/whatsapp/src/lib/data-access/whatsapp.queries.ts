import { inject } from '@angular/core';
import {
  QueryClient,
  injectInfiniteQuery,
  injectMutation,
} from '@tanstack/angular-query';
import { lastValueFrom } from 'rxjs';
import { PlantillasWhatsappApi } from './whatsapp.api';
import type { NuevaPlantilla, PlantillasQuery } from './whatsapp.models';

export const plantillasWaKeys = {
  all: ['whatsapp-plantillas'] as const,
  lista: (query: PlantillasQuery) =>
    [...plantillasWaKeys.all, 'lista', query] as const,
};

export const PLANTILLAS_POR_PAGINA = 24;

export function injectPlantillasWhatsapp(query: () => PlantillasQuery) {
  const api = inject(PlantillasWhatsappApi);
  return injectInfiniteQuery(() => {
    const filtros = query();
    return {
      queryKey: plantillasWaKeys.lista(filtros),
      queryFn: ({ pageParam }: { pageParam: string | undefined }) =>
        lastValueFrom(
          api.lista({
            ...filtros,
            limit: PLANTILLAS_POR_PAGINA,
            after: pageParam,
          }),
        ),
      initialPageParam: undefined as string | undefined,
      getNextPageParam: (ultima) => ultima.meta.siguiente ?? undefined,
      select: ({ pages }) => pages.flatMap((p) => p.data),
    };
  });
}

/** Aunque falle: un «sin confirmación» de Meta puede haberla creado o borrado. */
function injectCambioPlantillas<T, R>(
  cambio: (api: PlantillasWhatsappApi, input: T) => Promise<R>,
) {
  const api = inject(PlantillasWhatsappApi);
  const client = inject(QueryClient);
  return injectMutation(() => ({
    mutationFn: (input: T) => cambio(api, input),
    onSettled: () =>
      client.invalidateQueries({ queryKey: plantillasWaKeys.all }),
  }));
}

export function injectCrearPlantillaWhatsapp() {
  return injectCambioPlantillas((api, body: NuevaPlantilla) =>
    lastValueFrom(api.crear(body)),
  );
}

export function injectEliminarPlantillaWhatsapp() {
  return injectCambioPlantillas((api, nombre: string) =>
    lastValueFrom(api.eliminar(nombre)),
  );
}

export function injectSubirImagenPlantilla() {
  const api = inject(PlantillasWhatsappApi);
  return injectMutation(() => ({
    mutationFn: (archivo: File) => lastValueFrom(api.subirImagen(archivo)),
  }));
}
