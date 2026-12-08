import type { AppTone } from '@nova/app';
import type { HomologacionOpcion } from '@nova/core/catalogs';
import type { Provisionamiento, Verificacion } from '../data-access/alta.models';
import type { Ejecucion } from '../data-access/operaciones.models';

/** El perfil lo definen el router y el plan juntos. */
export function perfilDe(homologaciones: readonly HomologacionOpcion[] | undefined, planId: number | null, routerId: number | null): number | null {
  return homologaciones?.find((h) => h.servicioInternetId === planId && h.mikrotikRouterId === routerId)?.id ?? null;
}

/** La activación son dos órdenes; se resume en una para tratarla como las demás. */
export function resultadoDe(r: Provisionamiento): Ejecucion | null {
  const ultima = r.activacion ?? r.creacionSecret;
  return ultima && { ...ultima, estadoOperacion: r.completada ? 'EXITOSA' : ultima.estadoOperacion };
}

export interface Comprobacion {
  texto: string;
  bien: boolean;
  detalle?: string;
}

export function comprobaciones(v: Verificacion): Comprobacion[] {
  if (!v.encontrado) return [{ texto: 'El usuario existe en el router', bien: false }];
  return [
    { texto: 'El usuario existe en el router', bien: true },
    { texto: 'La contraseña coincide', bien: v.passwordCoincide === true },
    { texto: 'El profile coincide', bien: v.perfilCoincide === true, detalle: v.perfilCoincide ? v.perfilEsperado : `En el router: ${v.perfilEncontrado ?? 'ninguno'}. Se esperaba: ${v.perfilEsperado}` },
    { texto: 'El tipo de servicio sirve', bien: v.servicioCompatible === true, detalle: v.servicioEncontrado ?? undefined },
  ];
}

export const ESTADO_REMOTO: Record<'ACTIVA' | 'SUSPENDIDA', { label: string; tone: AppTone }> = {
  ACTIVA: { label: 'Está activo en el router', tone: 'success' },
  SUSPENDIDA: { label: 'Está deshabilitado en el router', tone: 'warning' },
};
