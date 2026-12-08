import type { AppStatusStyle } from '@nova/app';
import type { ListQuery, Referencia } from '@nova/shared/models';

export const ESTADOS_SERVICIO = ['ACTIVO', 'INACTIVO'] as const;
export type EstadoServicio = (typeof ESTADOS_SERVICIO)[number];

export const ESTADO_SERVICIO: Record<EstadoServicio, AppStatusStyle> = {
  ACTIVO: { label: 'Activo', tone: 'success' },
  INACTIVO: { label: 'Inactivo', tone: 'neutral' },
};

/** Lo común a un plan de internet y a un servicio adicional. */
interface ItemCatalogo extends Referencia {
  precio: number;
  estado: EstadoServicio;
  creadoEn: string;
  actualizadoEn: string;
}

/** Lo que el servidor calcula sobre cada fila. */
interface UsoDeFila {
  /** Clientes no eliminados que lo tienen. */
  clientes: number;
  /** Solo se elimina si nunca se usó. */
  eliminable: boolean;
}

/** Respuesta de crear y editar un plan. */
export interface PlanGuardado extends ItemCatalogo {
  velocidad: string | null;
}

/** Fila de `GET /servicio-internet`. */
export interface PlanInternet extends PlanGuardado, UsoDeFila {}

/** `GET /servicio-internet/:id`. */
export interface PlanInternetDetalle extends PlanInternet {
  /** A cuántos se les factura hoy. */
  clientesFacturables: number;
  uso: {
    clientesEliminados: number;
    accesos: number;
    instalaciones: number;
    desinstalaciones: number;
    homologaciones: number;
  };
}

export interface CambioPrecio {
  planId: number;
  precioAnterior: number;
  precioNuevo: number;
  clientesAfectados: number;
  clientesFacturables: number;
}

/** Respuesta de crear y editar un servicio adicional. */
export interface ServicioGuardado extends ItemCatalogo {
  descripcion: string | null;
  tipoServicioId: number | null;
}

/** Fila y detalle de `GET /servicio`. */
export interface ServicioAdicional extends ItemCatalogo, UsoDeFila {
  descripcion: string | null;
  tipo: Referencia | null;
}

export interface TipoServicio extends Referencia {
  descripcion: string | null;
  estado: EstadoServicio;
  creadoEn: string;
  actualizadoEn: string;
}

export interface PlanBody {
  nombre: string;
  velocidad?: string;
  precio: number;
}

/** El precio no entra aquí: tiene su ruta. `velocidad: null` la quita. */
export interface PlanCambios {
  nombre?: string;
  velocidad?: string | null;
  estado?: EstadoServicio;
}

export interface PrecioBody {
  precio: number;
  contrasenaActual: string;
}

export interface ServicioBody {
  nombre: string;
  descripcion?: string;
  precio: number;
  tipoServicioId?: number;
}

/** `null` quita la descripción o el tipo. */
export interface ServicioCambios {
  nombre?: string;
  descripcion?: string | null;
  precio?: number;
  estado?: EstadoServicio;
  tipoServicioId?: number | null;
}

export interface TipoServicioBody {
  nombre: string;
  descripcion?: string;
}

export const SERVICIO_ORDEN = ['nombre', 'precio', 'creadoEn'] as const;
export type ServicioOrden = (typeof SERVICIO_ORDEN)[number];

export interface PlanesQuery extends ListQuery<ServicioOrden> {
  estados?: EstadoServicio[];
}

export interface ServiciosQuery extends PlanesQuery {
  tipoServicioId?: number | null;
}

/** Ya está eliminado o no existe: no hay nada que corregir en el formulario. */
export const SERVICIO_DESAPARECIDO: readonly string[] = [
  'PLAN_INTERNET_NO_ENCONTRADO',
  'PLAN_INTERNET_ELIMINADO',
  'SERVICIO_ADICIONAL_NO_ENCONTRADO',
  'SERVICIO_ADICIONAL_ELIMINADO',
];

/** Llegan sin `campos`: se marcan en el nombre. */
export const NOMBRE_DUPLICADO: readonly string[] = [
  'PLAN_INTERNET_NOMBRE_DUPLICADO',
  'SERVICIO_ADICIONAL_NOMBRE_DUPLICADO',
  'TIPO_SERVICIO_NOMBRE_DUPLICADO',
];
