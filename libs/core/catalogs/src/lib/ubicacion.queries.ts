import { inject } from '@angular/core';
import { injectQuery } from '@tanstack/angular-query';
import { lastValueFrom } from 'rxjs';
import { UbicacionApi } from './ubicacion.api';

export const ubicacionKeys = {
  all: ['ubicacion'] as const,
  departamentos: () => [...ubicacionKeys.all, 'departamentos'] as const,
  municipios: (departamentoId: number | null) => [...ubicacionKeys.all, 'municipios', departamentoId] as const,
};

/** El catálogo no cambia desde la API: se pide una vez por sesión. */
const FIJO = Number.POSITIVE_INFINITY;

export function injectDepartamentos() {
  const api = inject(UbicacionApi);
  return injectQuery(() => ({
    queryKey: ubicacionKeys.departamentos(),
    queryFn: () => lastValueFrom(api.departamentos()),
    staleTime: FIJO,
  }));
}

/** Sin departamento no se pide nada. */
export function injectMunicipios(departamentoId: () => number | null) {
  const api = inject(UbicacionApi);
  return injectQuery(() => {
    const id = departamentoId();
    return {
      queryKey: ubicacionKeys.municipios(id),
      queryFn: () => lastValueFrom(api.municipios(id as number)),
      enabled: id !== null,
      staleTime: FIJO,
    };
  });
}
