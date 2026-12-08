import { toApiError } from '@nova/shared/util';
import type { BajaPorAprobar, SolicitudBaja } from '../data-access/autorizaciones.models';

/** Solo se responde una solicitud pendiente de una desinstalación que no ha empezado. */
export function porResponder({ autorizacion, desinstalacion }: SolicitudBaja): boolean {
  return autorizacion.estado === 'PENDIENTE' && desinstalacion.estado === 'PROGRAMADA';
}

export function consecuencia({ cliente, requiereRetiroEquipo }: BajaPorAprobar): string {
  const despues = {
    true: ' Quedará en proceso hasta completarla indicando si se recuperó el equipo.',
    false: ' La desinstalación quedará completada.',
    null: ' Si hay equipo por retirar, quedará en proceso hasta completarla.',
  }[`${requiereRetiroEquipo}`];
  return `El servicio de ${cliente} se corta ahora mismo y deja de facturarse. No se puede deshacer.${despues}`;
}

/** Errores que se corrigen en el mismo diálogo; los demás dejan la baja en otro estado. */
export function sigueAbierto(error: unknown): boolean {
  const { codigo, status } = toApiError(error);
  return codigo === 'REAUTENTICACION_INVALIDA' || codigo === 'VALIDACION' || status === 429;
}
