import { inject } from '@angular/core';
import { QueryClient, injectMutation, injectQuery, keepPreviousData } from '@tanstack/angular-query';
import { lastValueFrom } from 'rxjs';
import { TareasApi } from './tareas.api';
import type { EjecucionesQuery } from './tareas.models';

export const tareasKeys = {
  all: ['tareas'] as const,
  ejecuciones: (query: EjecucionesQuery) => [...tareasKeys.all, 'ejecuciones', query] as const,
  manuales: () => [...tareasKeys.all, 'manuales'] as const,
};

/** Mientras haya una ejecución en curso se vuelve a pedir cada 10 s; sin ella, solo al volver a la pestaña. */
export function injectEjecuciones(query: () => EjecucionesQuery) {
  const api = inject(TareasApi);
  return injectQuery(() => ({
    queryKey: tareasKeys.ejecuciones(query()),
    queryFn: () => lastValueFrom(api.ejecuciones(query())),
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: true,
    refetchInterval: (q) => (q.state.data?.data.some((e) => e.estado === 'EJECUTANDO' && !e.abandonada) ? 10_000 : false),
  }));
}

export function injectTareasManuales(enabled: () => boolean) {
  const api = inject(TareasApi);
  return injectQuery(() => ({
    queryKey: tareasKeys.manuales(),
    queryFn: () => lastValueFrom(api.manuales()),
    enabled: enabled(),
    staleTime: 5 * 60_000,
  }));
}

export function injectEjecutarTarea() {
  const api = inject(TareasApi);
  const client = inject(QueryClient);
  return injectMutation(() => ({
    mutationFn: (v: { tarea: string; contrasenaActual: string }) => lastValueFrom(api.ejecutar(v.tarea, v.contrasenaActual)),
    onSuccess: () => client.invalidateQueries({ queryKey: tareasKeys.all }),
  }));
}
