import type { EstadoOperacion, TipoOperacion } from '@nova/core/operaciones';
import type { ListQuery, Paginated } from '@nova/shared/models';
import type { OrigenPppoe } from './auditoria.models';
import type { AccionPermitida } from './operaciones.models';

export const ESTADOS_CUENTA = [
  'PENDIENTE_CREACION',
  'EN_INSTALACION',
  'PENDIENTE_ACTIVACION',
  'EN_ACTIVACION',
  'ACTIVA',
  'EN_SUSPENSION',
  'SUSPENDIDA',
  'EN_DESINSTALACION',
  'ELIMINADA',
  'CANCELADA',
  'ERROR',
] as const;
export type EstadoCuenta = (typeof ESTADOS_CUENTA)[number];

export const ORIGENES_CUENTA = ['INSTALACION', 'ALTA_MANUAL', 'EXTERNA_ADOPTADA'] as const;
export type OrigenCuenta = (typeof ORIGENES_CUENTA)[number];
export const ORIGEN_CUENTA: Record<OrigenCuenta, string> = {
  INSTALACION: 'Instalación',
  ALTA_MANUAL: 'Alta manual',
  EXTERNA_ADOPTADA: 'Adoptada del router',
};

export const BUSQUEDA_CUENTA_MAXIMA = 255;

export interface CuentasFiltros {
  search?: string;
  estadoCuenta?: EstadoCuenta | null;
  mikrotikRouterId?: number | null;
  servicioInternetId?: number | null;
  origen?: OrigenCuenta | null;
}

export type CuentasQuery = ListQuery & CuentasFiltros;

export interface CuentasContadores {
  porEstado: Record<EstadoCuenta, number>;
  total: number;
}

export interface ClienteDeCuenta {
  id: number;
  nombre: string;
  apellidos: string | null;
  telefono: string | null;
}

export interface CuentaFila {
  cuentaPppoeId: number;
  usuario: string;
  estadoCuenta: EstadoCuenta;
  cliente: ClienteDeCuenta;
  servicioInternet: { nombre: string; velocidad: string | null } | null;
  router: { nombre: string };
  ultimaOperacion: { tipo: TipoOperacion; estado: EstadoOperacion } | null;
}

export type CuentasPagina = Paginated<CuentaFila>;

export interface CuentaDetalle {
  cuentaPppoeId: number;
  usuario: string;
  estadoCuenta: EstadoCuenta;
  generadoEn: string;
  adoptadoEn: string | null;
  activadoEn: string | null;
  suspendidoEn: string | null;
  eliminadoEn: string | null;
  ultimaSincronizacionEn: string | null;
  ultimoError: string | null;
  generadoPor: { nombre: string } | null;
  adoptadoPor: { nombre: string } | null;
  cliente: ClienteDeCuenta & { direccion: string | null };
  accesoInternet: { tecnologia: string; metodoAutenticacion: string };
  servicioInternet: { nombre: string; velocidad: string | null; precio: number } | null;
  perfilHomologacion: { codigoPerfil: string; activo: boolean };
  router: { nombre: string; host: string; activo: boolean };
  origen: OrigenCuenta;
  instalaciones: { vinculoId: number; instalacion: { id: number } }[];
  ultimaOperacion: { id: number; tipo: TipoOperacion; estado: EstadoOperacion; errorMensaje: string | null; iniciadoEn: string | null } | null;
  /** Lo que el servidor deja hacer hoy con la cuenta. */
  acciones: {
    activar: AccionPermitida & { flujo: 'INSTALACION' | 'ALTA_MANUAL' | null; instalacionId: number | null };
    suspender: AccionPermitida;
    reactivar: AccionPermitida;
    darDeBaja: AccionPermitida;
    reintentarOperacion: AccionPermitida & { operacionId: number | null; requiereContrasena: boolean };
    recuperarOperacion: AccionPermitida & { operacionId: number | null };
  };
}

export interface CredencialesCuenta {
  cuentaPppoeId: number;
  usuario: string;
  contrasena: string;
}

export interface OperacionDeCuenta {
  id: number;
  tipo: TipoOperacion;
  estado: EstadoOperacion;
  origen: OrigenPppoe;
  numeroIntento: number;
  motivo: string | null;
  errorMensaje: string | null;
  creadoEn: string;
  iniciadoPor: { nombre: string } | null;
}

export type OperacionesDeCuentaPagina = Paginated<OperacionDeCuenta>;
