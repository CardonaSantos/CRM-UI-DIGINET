import { toApiError } from '@nova/shared/util';
import { CODIGO_DUPLICADO, HOMOLOGACION_DUPLICADA, type Homologacion } from '../data-access/homologaciones.models';

export const planTexto = (plan: Homologacion['servicioInternet']): string =>
  plan.velocidad ? `${plan.nombre} · ${plan.velocidad}` : plan.nombre;

/** En qué campo se marca un rechazo por repetido; `null` si es otra cosa. */
export function campoDuplicado(error: unknown): { campo: 'plan' | 'codigo'; mensaje: string } | null {
  const { codigo, message } = toApiError(error);
  if (codigo === HOMOLOGACION_DUPLICADA) return { campo: 'plan', mensaje: message };
  if (codigo === CODIGO_DUPLICADO) return { campo: 'codigo', mensaje: message };
  return null;
}

/** Qué pasa al activar o desactivar: solo cambia lo que se ofrece, no el router. */
export function avisoEstado(h: Homologacion): string {
  if (!h.activo) return 'Volverá a ofrecerse al preparar cuentas PPPoE.';
  const cuentas = h.conteos.cuentas;
  const conservan = cuentas === 1 ? ' La cuenta que la usa no cambia.' : cuentas ? ` Las ${cuentas} cuentas que la usan no cambian.` : '';
  return `Deja de ofrecerse para cuentas nuevas.${conservan}`;
}
