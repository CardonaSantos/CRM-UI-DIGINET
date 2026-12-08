import type { AppStatusStyle } from '@nova/app';
import type { Referencia } from '@nova/shared/models';

/*
 * Lo que comparten los trabajos en el domicilio del cliente (instalaciones y
 * desinstalaciones): quién va, las evidencias y lo que se hace en el router.
 */

export type RolTecnico = 'RESPONSABLE' | 'APOYO' | 'SUPERVISOR' | 'COBRADOR' | 'OTRO';

export const ROL_TECNICO: Record<RolTecnico, string> = {
  RESPONSABLE: 'Responsable',
  APOYO: 'Apoyo',
  SUPERVISOR: 'Supervisión',
  COBRADOR: 'Cobro',
  OTRO: 'Otro',
};

export const TIPOS_EVIDENCIA = ['ANTES', 'DESPUES', 'EQUIPO', 'ROUTER', 'ONU', 'ANTENA', 'CABLEADO', 'UBICACION', 'FIRMA', 'BOLETA', 'RECIBO', 'DOCUMENTO', 'OTRO'] as const;
export type TipoEvidencia = (typeof TIPOS_EVIDENCIA)[number];

export const TIPO_EVIDENCIA: Record<TipoEvidencia, string> = {
  ANTES: 'Antes',
  DESPUES: 'Después',
  EQUIPO: 'Equipo',
  ROUTER: 'Router',
  ONU: 'ONU',
  ANTENA: 'Antena',
  CABLEADO: 'Cableado',
  UBICACION: 'Ubicación',
  FIRMA: 'Firma',
  BOLETA: 'Boleta',
  RECIBO: 'Recibo',
  DOCUMENTO: 'Documento',
  OTRO: 'Otro',
};

export interface UsuarioOperacion {
  id: number;
  nombre: string;
  telefono: string | null;
}

export interface ClienteOperacion {
  id: number;
  nombre: string;
  apellidos: string | null;
  telefono: string | null;
  dpi: string | null;
  direccion: string | null;
}

export interface PlanOperacion extends Referencia {
  velocidad: string | null;
  precio: number | string | null;
}

export interface TecnicoAsignado {
  id: number;
  tecnicoId: number | null;
  rol: RolTecnico;
  esResponsable: boolean;
  tiempoMinutos: number | null;
  observaciones: string | null;
  /** El nombre que tenía al asignarlo: queda si el usuario se elimina. */
  tecnicoNombreSnapshot: string | null;
  tecnico: UsuarioOperacion | null;
}

export interface Evidencia {
  id: number;
  tipo: TipoEvidencia;
  descripcion: string | null;
  orden: number;
  creadoEn: string;
  media: { id: number; cdnUrl: string | null; mimeType: string | null; subidoPor?: UsuarioOperacion | null };
}

export interface Accion {
  habilitada: boolean;
  motivo: string | null;
}

export type TipoOperacion = 'CREAR_SECRET' | 'ACTIVAR_SECRET' | 'SUSPENDER_SERVICIO' | 'ELIMINAR_SECRET';

export const TIPO_OPERACION: Record<TipoOperacion, string> = {
  CREAR_SECRET: 'Creación del usuario en el router',
  ACTIVAR_SECRET: 'Activación del servicio',
  SUSPENDER_SERVICIO: 'Suspensión del servicio',
  ELIMINAR_SECRET: 'Eliminación del usuario en el router',
};

export type EstadoOperacion = 'PENDIENTE' | 'AUTORIZADA' | 'EJECUTANDO' | 'EXITOSA' | 'PARCIAL' | 'FALLIDA' | 'CANCELADA';

export const ESTADO_OPERACION: Record<EstadoOperacion, AppStatusStyle> = {
  PENDIENTE: { label: 'Pendiente', tone: 'warning' },
  AUTORIZADA: { label: 'Autorizada', tone: 'info' },
  EJECUTANDO: { label: 'En curso', tone: 'info' },
  EXITOSA: { label: 'Correcta', tone: 'success' },
  PARCIAL: { label: 'Incompleta', tone: 'warning' },
  FALLIDA: { label: 'Falló', tone: 'danger' },
  CANCELADA: { label: 'Cancelada', tone: 'neutral' },
};

export interface NuevaEvidencia {
  archivo: File;
  tipo: TipoEvidencia;
  descripcion?: string;
}

export function nombreCliente(c: { nombre: string; apellidos: string | null }): string {
  return [c.nombre, c.apellidos].filter(Boolean).join(' ');
}

export function nombreTecnico(t: TecnicoAsignado): string {
  return t.tecnico?.nombre ?? t.tecnicoNombreSnapshot ?? 'Usuario eliminado';
}

/** Multipart de las evidencias: el mismo en los dos módulos. */
export function formularioEvidencia({ archivo, tipo, descripcion }: NuevaEvidencia): FormData {
  const form = new FormData();
  form.append('file', archivo);
  form.append('tipo', tipo);
  if (descripcion) form.append('descripcion', descripcion);
  return form;
}
