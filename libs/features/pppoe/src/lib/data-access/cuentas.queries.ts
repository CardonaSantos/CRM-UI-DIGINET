import { inject } from '@angular/core';
import { injectMutation, injectQuery, keepPreviousData } from '@tanstack/angular-query';
import { lastValueFrom } from 'rxjs';
import { CuentasApi } from './cuentas.api';
import type { CuentasFiltros, CuentasQuery } from './cuentas.models';
import { CADA_EN_CURSO, enCurso } from './operaciones.queries';

export const OPERACIONES_POR_CUENTA = 50;

export const cuentasKeys = {
  all: ['pppoe', 'cuentas'] as const,
  lista: (query: CuentasQuery) => [...cuentasKeys.all, 'lista', query] as const,
  contadores: (filtros: CuentasFiltros) => [...cuentasKeys.all, 'contadores', filtros] as const,
  detalle: (id: number) => [...cuentasKeys.all, 'detalle', id] as const,
  operaciones: (id: number) => [...cuentasKeys.all, 'operaciones', id] as const,
};

export function injectCuentasList(query: () => CuentasQuery) {
  const api = inject(CuentasApi);
  return injectQuery(() => ({
    queryKey: cuentasKeys.lista(query()),
    queryFn: () => lastValueFrom(api.lista(query())),
    placeholderData: keepPreviousData,
    // Las cuentas cambian desde instalaciones y cobranza, sin aviso en vivo.
    refetchOnWindowFocus: true,
  }));
}

export function injectCuentasContadores(filtros: () => CuentasFiltros) {
  const api = inject(CuentasApi);
  return injectQuery(() => ({
    queryKey: cuentasKeys.contadores(filtros()),
    queryFn: () => lastValueFrom(api.contadores(filtros())),
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: true,
  }));
}

export function injectCuenta(id: () => number) {
  const api = inject(CuentasApi);
  return injectQuery(() => ({
    queryKey: cuentasKeys.detalle(id()),
    queryFn: () => lastValueFrom(api.detalle(id())),
    refetchOnWindowFocus: true,
    refetchInterval: (q) => (enCurso(q.state.data?.ultimaOperacion?.estado) ? CADA_EN_CURSO : false),
  }));
}

export function injectOperacionesDeCuenta(id: () => number) {
  const api = inject(CuentasApi);
  return injectQuery(() => ({
    queryKey: cuentasKeys.operaciones(id()),
    queryFn: () => lastValueFrom(api.operaciones(id(), OPERACIONES_POR_CUENTA)),
    refetchOnWindowFocus: true,
  }));
}

/** La contraseña no se guarda en la caché. */
export function injectRevelarCuenta() {
  const api = inject(CuentasApi);
  return injectMutation(() => ({
    mutationFn: (id: number) => lastValueFrom(api.revelar(id)),
    gcTime: 0,
  }));
}
