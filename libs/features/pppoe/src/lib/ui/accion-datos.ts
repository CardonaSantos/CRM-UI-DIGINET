import { toApiError } from '@nova/shared/util';
import type { AccionCuenta } from '../data-access/operaciones.models';

/** Lo que se va a pedir al router. */
export type AccionPppoe =
  | { tipo: AccionCuenta | 'activar'; cuentaId: number; usuario: string; cliente: string }
  | { tipo: 'reintentar'; operacionId: number; usuario: string; cliente: string; requiereContrasena: boolean };

interface Textos {
  titulo: string;
  boton: string;
  aviso: (a: AccionPppoe) => string;
  peligro: boolean;
  hecho: string;
}

export const TEXTOS: Record<AccionPppoe['tipo'], Textos> = {
  suspender: {
    titulo: 'Suspender el servicio',
    boton: 'Suspender servicio',
    aviso: (a) => `${a.cliente} (${a.usuario}) se queda sin internet y el cliente pasa a suspendido.`,
    peligro: true,
    hecho: 'Servicio suspendido',
  },
  activar: {
    titulo: 'Activar el servicio',
    boton: 'Activar servicio',
    aviso: (a) => `Se crea el usuario ${a.usuario} en el router y ${a.cliente} queda con internet.`,
    peligro: false,
    hecho: 'Servicio activado',
  },
  reactivar: {
    titulo: 'Reactivar el servicio',
    boton: 'Reactivar servicio',
    aviso: (a) => `${a.cliente} (${a.usuario}) vuelve a tener internet y el cliente pasa a activo.`,
    peligro: false,
    hecho: 'Servicio reactivado',
  },
  'dar-de-baja': {
    titulo: 'Dar de baja la cuenta',
    boton: 'Dar de baja',
    aviso: (a) => `Se elimina el usuario ${a.usuario} del router. No se puede deshacer: ${a.cliente} necesitaría una cuenta nueva.`,
    peligro: true,
    hecho: 'Cuenta dada de baja',
  },
  reintentar: {
    titulo: 'Reintentar la operación',
    boton: 'Reintentar',
    aviso: (a) => `Se vuelve a enviar la orden al router para ${a.cliente} (${a.usuario}).`,
    peligro: false,
    hecho: 'Operación completada',
  },
};

export const pideContrasena = (a: AccionPppoe) => a.tipo !== 'reintentar' || a.requiereContrasena;
export const pideMotivo = (a: AccionPppoe) => a.tipo !== 'reintentar' && a.tipo !== 'activar';

/** `crypto.randomUUID` no existe al entrar por la red local sin HTTPS. */
export const nuevaClave = () => `ui-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;

export interface Rechazo {
  /** La contraseña estaba mal: se marca su campo. */
  contrasena: boolean;
  mensaje: string;
}

/** Sin respuesta o con el servidor caído no se sabe si el router llegó a obedecer. */
export function rechazoDe(error: unknown): Rechazo {
  const e = toApiError(error);
  if (e.status === 0 || e.status >= 500) {
    return { contrasena: false, mensaje: 'No supimos cómo terminó. Cierra y revisa el estado de la cuenta antes de repetir.' };
  }
  return { contrasena: e.status === 401 || e.codigo === 'REAUTENTICACION_INVALIDA', mensaje: e.message };
}

/** Recién empezada, lo normal es que el router siga trabajando. */
export const ESPERA_ATASCADA = 2 * 60_000;

export function pareceAtascada(iniciadoEn: string | null, ahora = Date.now()): boolean {
  return !iniciadoEn || ahora - Date.parse(iniciadoEn) > ESPERA_ATASCADA;
}
