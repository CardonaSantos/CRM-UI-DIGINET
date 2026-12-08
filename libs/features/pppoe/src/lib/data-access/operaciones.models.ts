import type { EstadoOperacion, TipoOperacion } from '@nova/core/operaciones';
import type { ListQuery, Paginated } from '@nova/shared/models';
import type { OrigenPppoe } from './auditoria.models';

export const TIPOS_OPERACION: readonly TipoOperacion[] = ['CREAR_SECRET', 'ACTIVAR_SECRET', 'SUSPENDER_SERVICIO', 'ELIMINAR_SECRET'];
export const ORIGENES_OPERACION: readonly OrigenPppoe[] = ['OPERADOR', 'SISTEMA', 'COBRANZA_AUTOMATICA'];

/** Las vistas de la lista: cada una junta los estados que se atienden igual. */
export const VISTAS_OPERACION = ['fallo', 'curso', 'correctas', 'canceladas'] as const;
export type VistaOperaciones = 'todas' | (typeof VISTAS_OPERACION)[number];
export const ESTADOS_DE_VISTA: Record<(typeof VISTAS_OPERACION)[number], readonly EstadoOperacion[]> = {
  fallo: ['FALLIDA', 'PARCIAL'],
  curso: ['PENDIENTE', 'AUTORIZADA', 'EJECUTANDO'],
  correctas: ['EXITOSA'],
  canceladas: ['CANCELADA'],
};

export interface OperacionesFiltros {
  search?: string;
  tipos?: readonly TipoOperacion[];
  origenes?: readonly OrigenPppoe[];
  mikrotikRouterId?: number | null;
  cuentaPppoeId?: number | null;
  fechaDesde?: string | null;
  fechaHasta?: string | null;
}

export type OperacionesQuery = ListQuery & OperacionesFiltros & { estados?: readonly EstadoOperacion[] };

export interface OperacionesContadores {
  porEstado: Record<EstadoOperacion, number>;
  total: number;
}

export interface OperacionFila {
  id: number;
  cuentaPppoeId: number;
  tipo: TipoOperacion;
  estado: EstadoOperacion;
  origen: OrigenPppoe;
  numeroIntento: number;
  reintentoDeId: number | null;
  contextoEliminacion: 'DESINSTALACION' | 'BAJA_MANUAL' | 'CONTEXTO_INVALIDO' | null;
  usuarioPppoeSnapshot: string;
  codigoPerfilSnapshot: string | null;
  motivo: string | null;
  errorMensaje: string | null;
  creadoEn: string;
  iniciadoEn: string | null;
  finalizadoEn: string | null;
  instalacionId: number | null;
  desinstalacionId: number | null;
  iniciadoPor: { nombre: string } | null;
  mikrotikRouter: { nombre: string };
  cuentaPppoe: { accesoInternet: { cliente: { id: number; nombre: string; apellidos: string | null; telefono: string | null } } };
}

export type OperacionesPagina = Paginated<OperacionFila>;

export type EstadoPaso = 'PENDIENTE' | 'EJECUTANDO' | 'EXITOSO' | 'FALLIDO' | 'OMITIDO';
export type TipoPaso =
  | 'CONECTAR_ROUTER'
  | 'BUSCAR_SECRET'
  | 'AGREGAR_SECRET'
  | 'CONFIRMAR_SECRET'
  | 'HABILITAR_SECRET'
  | 'DESHABILITAR_SECRET'
  | 'REMOVER_SESION_ACTIVA'
  | 'ELIMINAR_SECRET';

export interface PasoOperacion {
  id: number;
  tipo: TipoPaso;
  estado: EstadoPaso;
  errorMensaje: string | null;
  iniciadoEn: string | null;
}

export interface AccionPermitida {
  habilitada: boolean;
  motivo: string | null;
}

export interface OperacionDetalle extends OperacionFila {
  pasos: PasoOperacion[];
  reintentos: { id: number; numeroIntento: number; estado: EstadoOperacion; creadoEn: string }[];
  acciones: { reintentar: AccionPermitida & { requiereContrasena: boolean }; recuperar: AccionPermitida; cancelar: AccionPermitida };
}

/** Lo que responde el router: una operación que falla llega así, no como error. */
export interface Ejecucion {
  operacionId: number;
  cuentaPppoeId: number;
  tipo: TipoOperacion;
  estadoOperacion: EstadoOperacion;
  errorMensaje: string | null;
}

export type AccionCuenta = 'suspender' | 'reactivar' | 'dar-de-baja';

export interface Solicitud {
  motivo: string;
  contrasenaActual: string;
  /** Repetirla con la misma clave no vuelve a tocar el router. */
  claveIdempotencia: string;
}
