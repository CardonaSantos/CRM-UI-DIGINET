import type { AppAlertTone } from '@nova/app';
import type { DesinstalacionDetalle } from '../data-access/desinstalaciones.models';

export interface Aviso {
  tono: AppAlertTone;
  texto: string;
}

/** En qué está el servicio y qué falta; nada cuando ya está cerrada. */
export function avisoDe(d: DesinstalacionDetalle | undefined): Aviso | null {
  if (!d) return null;
  if (d.estado === 'PROGRAMADA') {
    const pendiente = d.ultimaAutorizacion?.estado === 'PENDIENTE';
    return {
      tono: 'info',
      texto: pendiente ? 'La autorización está pendiente: el servicio sigue activo hasta aprobarla.' : 'Todavía no se ha pedido la autorización: el servicio sigue activo.',
    };
  }
  if (d.estado !== 'EN_PROCESO') return null;
  if (!d.acciones.completar.habilitada) return { tono: 'warning', texto: d.acciones.completar.motivo ?? 'Todavía no puede completarse.' };
  if (!d.bajaConfirmada) return null;
  return {
    tono: 'info',
    texto: d.requiereRetiroEquipo ? 'El servicio ya está cortado. Falta retirar el equipo: complétala indicando si se recuperó.' : 'El servicio ya está cortado: falta completarla.',
  };
}
