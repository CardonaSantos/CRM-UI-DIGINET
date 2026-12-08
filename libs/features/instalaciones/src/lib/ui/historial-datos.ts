import { TIPO_OPERACION } from '@nova/core/operaciones';
import type { RegistroPppoe } from '../data-access/auditoria.models';

export function queDe(r: RegistroPppoe): string {
  if (r.tipoRegistro === 'AUDITORIA') return r.auditoria.descripcion;
  const { tipo, numeroIntento, errorMensaje } = r.operacion;
  const intento = numeroIntento > 1 ? ` (intento ${numeroIntento})` : '';
  return `${TIPO_OPERACION[tipo]}${intento}${errorMensaje ? `: ${errorMensaje}` : ''}`;
}

/** Los hechos sueltos no tienen resultado. */
export function estadoDeRegistro(r: RegistroPppoe): string | null {
  return r.tipoRegistro === 'OPERACION' ? r.operacion.estado : null;
}

export function quienDe(r: RegistroPppoe): string {
  if (r.tipoRegistro === 'OPERACION') return r.actores.iniciadoPor?.nombre ?? 'El sistema';
  return r.auditoria.operador?.nombre ?? r.auditoria.operadorNombreSnapshot ?? 'El sistema';
}
