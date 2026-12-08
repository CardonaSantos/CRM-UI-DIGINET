/**
 * Tipos del servidor que usan varios módulos, con sus mismos nombres.
 * Antes de declarar uno parecido en un módulo, reusar estos.
 */

/** `{ id, nombre }` con el que el servidor referencia técnicos, sectores, etiquetas… */
export interface Referencia {
  id: number;
  nombre: string;
}

export type PrioridadTicket = 'BAJA' | 'MEDIA' | 'ALTA' | 'URGENTE';
export type EstadoTicket = 'ABIERTA' | 'EN_PROCESO' | 'EN_REVISION' | 'RESUELTA' | 'CANCELADA';
export type EstadoCobranzaCliente = 'AL_DIA' | 'PAGO_PENDIENTE' | 'ATRASADO' | 'MOROSO';
