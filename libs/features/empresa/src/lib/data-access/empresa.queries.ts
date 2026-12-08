import { inject } from '@angular/core';
import { QueryClient, injectMutation, injectQuery } from '@tanstack/angular-query';
import { lastValueFrom } from 'rxjs';
import { EmpresaApi } from './empresa.api';
import type { EmpresaCambios } from './empresa.models';

export const empresaKeys = {
  todas: ['empresa'] as const,
  detalle: ['empresa', 'detalle'] as const,
};

export function injectEmpresa() {
  const api = inject(EmpresaApi);
  return injectQuery(() => ({ queryKey: empresaKeys.detalle, queryFn: () => lastValueFrom(api.obtener()) }));
}

export function injectActualizarEmpresa() {
  const api = inject(EmpresaApi);
  const client = inject(QueryClient);
  return injectMutation(() => ({
    mutationFn: (cambios: EmpresaCambios) => lastValueFrom(api.actualizar(cambios)),
    onSettled: () => client.invalidateQueries({ queryKey: empresaKeys.todas }),
  }));
}
