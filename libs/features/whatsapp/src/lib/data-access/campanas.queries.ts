import { inject } from '@angular/core';
import type { ListQuery } from '@nova/shared/models';
import {
  QueryClient,
  injectMutation,
  injectQuery,
  keepPreviousData,
} from '@tanstack/angular-query';
import { lastValueFrom } from 'rxjs';
import { CampanasApi } from './campanas.api';
import type {
  Campania,
  DestinatariosQuery,
  EnviosQuery,
  NuevaCampania,
} from './campanas.models';
import { PlantillasWhatsappApi } from './whatsapp.api';
import type { Plantilla } from './whatsapp.models';
import { plantillasWaKeys } from './whatsapp.queries';

export const campanasKeys = {
  all: ['whatsapp-campanas'] as const,
  destinatarios: (query: DestinatariosQuery) =>
    [...campanasKeys.all, 'destinatarios', query] as const,
  tarifas: () => [...campanasKeys.all, 'tarifas'] as const,
  lista: (query: ListQuery) => [...campanasKeys.all, 'lista', query] as const,
  detalle: (id: number) => [...campanasKeys.all, 'detalle', id] as const,
  envios: (id: number, query: EnviosQuery, avance: string) =>
    [...campanasKeys.all, 'envios', id, query, avance] as const,
};

/** Cada cuánto se pregunta por una campaña que se está enviando. */
const CADA_EN_CURSO = 4_000;

const enCurso = (c: Campania | undefined) => c?.estado === 'EN_CURSO';

/** Tope de páginas de Meta que se recorren para llenar el selector. */
const PAGINAS_MAXIMAS = 10;

/** Todas las aprobadas, juntando las páginas por cursor. */
export function injectPlantillasAprobadas() {
  const api = inject(PlantillasWhatsappApi);
  return injectQuery(() => ({
    queryKey: [...plantillasWaKeys.all, 'aprobadas'],
    queryFn: async () => {
      const todas: Plantilla[] = [];
      let after: string | undefined;
      for (let i = 0; i < PAGINAS_MAXIMAS; i++) {
        const pagina = await lastValueFrom(
          api.lista({ status: 'APPROVED', limit: 100, after }),
        );
        todas.push(...pagina.data);
        after = pagina.meta.siguiente ?? undefined;
        if (!after) break;
      }
      return todas;
    },
  }));
}

export function injectDestinatarios(query: () => DestinatariosQuery) {
  const api = inject(CampanasApi);
  return injectQuery(() => ({
    queryKey: campanasKeys.destinatarios(query()),
    queryFn: () => lastValueFrom(api.destinatarios(query())),
    placeholderData: keepPreviousData,
  }));
}

export function injectTarifasCampania() {
  const api = inject(CampanasApi);
  return injectQuery(() => ({
    queryKey: campanasKeys.tarifas(),
    queryFn: () => lastValueFrom(api.tarifas()),
    staleTime: 5 * 60_000,
    retry: false,
  }));
}

/** Sin reintentos: repetir un envío escribiría dos veces a los clientes. */
export function injectEnviarCampania() {
  const api = inject(CampanasApi);
  const client = inject(QueryClient);
  return injectMutation(() => ({
    mutationFn: (body: NuevaCampania) => lastValueFrom(api.enviar(body)),
    retry: false,
    onSettled: () => client.invalidateQueries({ queryKey: campanasKeys.all }),
  }));
}

export function injectCampanasList(query: () => ListQuery) {
  const api = inject(CampanasApi);
  return injectQuery(() => ({
    queryKey: campanasKeys.lista(query()),
    queryFn: () => lastValueFrom(api.lista(query())),
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: true,
    refetchInterval: (q) =>
      q.state.data?.data.some(enCurso) ? CADA_EN_CURSO : false,
  }));
}

export function injectCampania(id: () => number) {
  const api = inject(CampanasApi);
  return injectQuery(() => ({
    queryKey: campanasKeys.detalle(id()),
    queryFn: () => lastValueFrom(api.detalle(id())),
    refetchOnWindowFocus: true,
    refetchInterval: (q) => (enCurso(q.state.data) ? CADA_EN_CURSO : false),
  }));
}

/** `avance` cambia cuando la campaña avanza: así los destinos se vuelven a pedir. */
export function injectEnvios(
  id: () => number,
  query: () => EnviosQuery,
  avance: () => string,
) {
  const api = inject(CampanasApi);
  return injectQuery(() => ({
    queryKey: campanasKeys.envios(id(), query(), avance()),
    queryFn: () => lastValueFrom(api.envios(id(), query())),
    placeholderData: keepPreviousData,
  }));
}

export function injectReanudarCampania() {
  const api = inject(CampanasApi);
  const client = inject(QueryClient);
  return injectMutation(() => ({
    mutationFn: (id: number) => lastValueFrom(api.reanudar(id)),
    retry: false,
    onSettled: () => client.invalidateQueries({ queryKey: campanasKeys.all }),
  }));
}
