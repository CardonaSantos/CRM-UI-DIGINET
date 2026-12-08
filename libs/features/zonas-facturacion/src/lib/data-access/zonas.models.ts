/**
 * Contrato de `/facturacion-zona`, verificado en el código del servidor en
 * `a772a66` (módulo `zona-facturacion`). Los nombres de campo son los suyos.
 */
import type { AppStatusStyle } from '@nova/app';

/** En orden de escalera: se sube un modo a la vez y se baja a cualquiera. */
export const MODOS_CORTE = ['DESACTIVADO', 'SOLO_LISTA', 'CON_APROBACION', 'AUTOMATICO'] as const;
export type ModoCorte = (typeof MODOS_CORTE)[number];

export const MODO_CORTE: Record<ModoCorte, AppStatusStyle & { label: string; descripcion: string }> = {
  DESACTIVADO: { label: 'Desactivado', tone: 'neutral', descripcion: 'La zona no entra en cobranza ni en cortes.' },
  SOLO_LISTA: { label: 'Solo lista', tone: 'info', descripcion: 'Arma la lista de a quién se cortaría. No avisa ni corta.' },
  CON_APROBACION: {
    label: 'Con aprobación',
    tone: 'warning',
    descripcion: 'Avisa la mora y deja el lote pendiente: se corta cuando alguien lo aprueba.',
  },
  AUTOMATICO: { label: 'Automático', tone: 'danger', descripcion: 'Avisa la mora y corta sin que nadie lo apruebe.' },
};

export interface CorteZona {
  modo: ModoCorte;
  facturasVencidas: number | null;
  diasGracia: number | null;
  maxReintentos: number;
  configuradoEn: string | null;
  configuradoPorId: number | null;
  /** Desde cuándo está en el modo actual; de `SOLO_LISTA` se sube tras un mes. */
  modoDesde: string | null;
}

/** Interruptores de avisos; `enviarRecordatorio` es el general. */
export interface AvisosZona {
  enviarRecordatorio: boolean;
  enviarRecordatorioGeneracion: boolean;
  enviarAvisoPago: boolean;
  enviarRecordatorio1: boolean;
  enviarRecordatorio2: boolean;
}

/** Lo que recibe `POST /facturacion-zona`: todo es obligatorio. */
export interface ZonaBody extends AvisosZona {
  nombre: string;
  diaGeneracionFactura: number;
  diaPago: number;
  diaRecordatorio: number;
  diaSegundoRecordatorio: number;
}

/** `PATCH /facturacion-zona/:id`: solo lo que cambia y ninguno admite `null`. */
export type ZonaCambios = Partial<ZonaBody>;

/** Respuesta de crear y editar. */
export interface ZonaFacturacionGuardada extends AvisosZona {
  id: number;
  nombre: string;
  diaGeneracionFactura: number;
  diaPago: number;
  /** `null` solo en zonas anteriores sin configurar. */
  diaRecordatorio: number | null;
  diaSegundoRecordatorio: number | null;
  creadoEn: string;
  actualizadoEn: string;
  corte: CorteZona;
}

/** Fila del listado y respuesta de `GET /facturacion-zona/:id`. */
export interface ZonaFacturacion extends ZonaFacturacionGuardada {
  /** No cuenta los clientes eliminados. */
  clientesCount: number;
  facturasCount: number;
}

/** Lo que no viaja no cambia; `null` quita (solo con el corte desactivado). */
export interface CorteCambios {
  modo?: ModoCorte;
  facturasVencidas?: number | null;
  diasGracia?: number | null;
  maxReintentos?: number;
}

export interface CorteBody extends CorteCambios {
  contrasenaActual: string;
}

export const ZONA_ORDEN = ['nombre', 'diaGeneracionFactura', 'diaPago', 'creadoEn'] as const;
export type ZonaOrden = (typeof ZONA_ORDEN)[number];

export interface ZonasQuery {
  page: number;
  limit: number;
  search?: string;
  sortBy?: ZonaOrden;
  sortDir?: 'asc' | 'desc';
}

/** La zona ya no está: quien la tenga abierta vuelve a la lista. */
export const ZONA_DESAPARECIDA: readonly string[] = ['ZONA_FACTURACION_NO_ENCONTRADA', 'ZONA_FACTURACION_ELIMINADA'];
