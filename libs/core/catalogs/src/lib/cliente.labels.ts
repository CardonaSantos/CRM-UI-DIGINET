import type { AppStatusStyle } from '@nova/app';

/** Estado operativo del cliente: lo definen PPPoE, las desinstalaciones y el ajuste manual. */
export const ESTADOS_CLIENTE = ['ACTIVO', 'SUSPENDIDO', 'DESINSTALADO', 'PENDIENTE_ACTIVO', 'EN_INSTALACION'] as const;
export type EstadoCliente = (typeof ESTADOS_CLIENTE)[number];

/** Cobranza: la calcula el servidor a partir de las facturas. */
export const ESTADOS_COBRANZA = ['AL_DIA', 'PAGO_PENDIENTE', 'ATRASADO', 'MOROSO'] as const;
export type EstadoCobranza = (typeof ESTADOS_COBRANZA)[number];

export const ESTADO_CLIENTE: Record<EstadoCliente, AppStatusStyle> = {
  ACTIVO: { label: 'Activo', tone: 'success' },
  SUSPENDIDO: { label: 'Suspendido', tone: 'danger' },
  DESINSTALADO: { label: 'Desinstalado', tone: 'neutral' },
  PENDIENTE_ACTIVO: { label: 'Pendiente de activar', tone: 'warning' },
  EN_INSTALACION: { label: 'En instalación', tone: 'info' },
};

export const ESTADO_COBRANZA: Record<EstadoCobranza, AppStatusStyle> = {
  AL_DIA: { label: 'Al día', tone: 'success' },
  PAGO_PENDIENTE: { label: 'Pago pendiente', tone: 'warning' },
  ATRASADO: { label: 'Atrasado', tone: 'warning' },
  MOROSO: { label: 'Moroso', tone: 'danger' },
};

/** Estado de la cuenta PPPoE. Texto abierto: un estado nuevo del servidor se muestra tal cual. */
export const ESTADO_PPPOE: Record<string, AppStatusStyle> = {
  PENDIENTE_CREACION: { label: 'Por crear', tone: 'warning' },
  EN_INSTALACION: { label: 'En instalación', tone: 'info' },
  PENDIENTE_ACTIVACION: { label: 'Por activar', tone: 'warning' },
  EN_ACTIVACION: { label: 'Activando', tone: 'info' },
  ACTIVA: { label: 'Activa', tone: 'success' },
  EN_SUSPENSION: { label: 'Suspendiendo', tone: 'warning' },
  SUSPENDIDA: { label: 'Suspendida', tone: 'danger' },
  EN_DESINSTALACION: { label: 'Desinstalando', tone: 'warning' },
  ELIMINADA: { label: 'Eliminada', tone: 'neutral' },
  CANCELADA: { label: 'Cancelada', tone: 'neutral' },
  ERROR: { label: 'Con error', tone: 'danger' },
};
