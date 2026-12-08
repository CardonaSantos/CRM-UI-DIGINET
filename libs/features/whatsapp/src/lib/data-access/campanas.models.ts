import type { AppStatusStyle } from '@nova/app';
import type { EstadoCliente, EstadoCobranza } from '@nova/core/catalogs';
import type { ListQuery } from '@nova/shared/models';

export const ESTADOS_CAMPANIA = [
  'EN_CURSO',
  'COMPLETADA',
  'INTERRUMPIDA',
] as const;
export type EstadoCampania = (typeof ESTADOS_CAMPANIA)[number];

export const ESTADO_CAMPANIA: Record<EstadoCampania, AppStatusStyle> = {
  EN_CURSO: { label: 'En curso', tone: 'info' },
  COMPLETADA: { label: 'Completada', tone: 'success' },
  INTERRUMPIDA: { label: 'Interrumpida', tone: 'warning' },
};

export type EstadoEnvio =
  | 'PENDIENTE'
  | 'ENVIANDO'
  | 'ENVIADO'
  | 'FALLIDO'
  | 'OMITIDO'
  | 'SIN_CONFIRMAR';

/** `ENVIADO` es que WhatsApp lo aceptó, no que el cliente ya lo leyó. */
export const ESTADO_ENVIO: Record<EstadoEnvio, AppStatusStyle> = {
  ENVIADO: { label: 'Enviado', tone: 'success' },
  PENDIENTE: { label: 'Pendiente', tone: 'warning' },
  ENVIANDO: { label: 'Enviando', tone: 'info' },
  FALLIDO: { label: 'Fallido', tone: 'danger' },
  SIN_CONFIRMAR: { label: 'Sin confirmar', tone: 'warning' },
  OMITIDO: { label: 'Omitido', tone: 'neutral' },
};

export type MotivoEnvio =
  | 'CLIENTE_ELIMINADO'
  | 'WHATSAPP_DESACTIVADO'
  | 'SIN_TELEFONO_VALIDO'
  | 'TELEFONO_REPETIDO'
  | 'RECHAZADO_POR_PROVEEDOR'
  | 'ENVIO_SIN_CONFIRMAR';

export const MOTIVO_ENVIO: Record<MotivoEnvio, string> = {
  CLIENTE_ELIMINADO: 'El cliente fue eliminado',
  WHATSAPP_DESACTIVADO: 'Tiene WhatsApp desactivado',
  SIN_TELEFONO_VALIDO: 'Sin teléfono válido',
  TELEFONO_REPETIDO: 'Número repetido en la campaña',
  RECHAZADO_POR_PROVEEDOR: 'WhatsApp lo rechazó',
  ENVIO_SIN_CONFIRMAR: 'No se sabe si llegó',
};

export interface Envio {
  id: number;
  clienteId: number;
  cliente: string;
  telefono: string | null;
  estado: EstadoEnvio;
  motivo: MotivoEnvio | null;
  /** Explicación de WhatsApp cuando lo rechaza. */
  detalle: string | null;
  intentadoEn: string | null;
}

export interface EnviosQuery extends ListQuery {
  estado?: EstadoEnvio;
}

export interface Campania {
  id: number;
  plantilla: string;
  idioma: string;
  imagenUrl: string | null;
  estado: EstadoCampania;
  creadaEn: string;
  finalizadaEn: string | null;
  creadaPor: { id: number; nombre: string } | null;
  totales: {
    total: number;
    pendientes: number;
    enviados: number;
    fallidos: number;
    omitidos: number;
    sinConfirmar: number;
  };
}

export interface NuevaCampania {
  plantilla: string;
  idioma: string;
  clienteIds: number[];
  imagenUrl?: string;
}

/** Máximo de clientes por campaña y de caracteres de la dirección de la imagen. */
export const LIMITES_CAMPANIA = { clientes: 2000, imagenUrl: 2000 } as const;

export interface DestinatariosQuery {
  nombre?: string;
  zonaId?: number;
  departamentoId?: number;
  municipioId?: number;
  sectorId?: number;
  estado?: EstadoCliente;
  estadoCobranza?: EstadoCobranza;
  /** Cantidad exacta de facturas con deuda. */
  facturasPendientes?: number;
}

/** La ruta devuelve todos los que coinciden, sin paginar. */
export interface Destinatario {
  id: number;
  nombre: string;
  apellidos: string | null;
  facturasPendientes: number;
  estadoCliente: string;
  estadoCobranza: string;
  telefono: string | null;
  telefonoReferencia: string | null;
}

/** Precio aproximado por mensaje; `null` sin configurar en el servidor. */
export interface TarifasCampania {
  moneda: string;
  marketing: number | null;
  servicio: number | null;
}
