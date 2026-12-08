import type { AppStatusStyle } from '@nova/app';
import type { Paginated, Referencia } from '@nova/shared/models';

export type AccionAuditoria =
  | 'PERFIL_HOMOLOGADO'
  | 'PERFIL_ACTUALIZADO'
  | 'PERFIL_ACTIVADO'
  | 'PERFIL_DESACTIVADO'
  | 'PREALTA_CREADA'
  | 'PREALTA_CANCELADA'
  | 'CONTRASENA_GENERADA'
  | 'CREACION_AUTORIZADA'
  | 'CREACION_CANCELADA'
  | 'SECRET_CREADO'
  | 'SECRET_HABILITADO'
  | 'SERVICIO_ACTIVADO'
  | 'SERVICIO_REACTIVADO'
  | 'SECRET_DESHABILITADO'
  | 'SERVICIO_SUSPENDIDO'
  | 'SESION_ACTIVA_REMOVIDA'
  | 'DESINSTALACION_AUTORIZADA'
  | 'DESINSTALACION_RECHAZADA'
  | 'SECRET_ELIMINADO'
  | 'REAUTENTICACION_EXITOSA'
  | 'REAUTENTICACION_FALLIDA'
  | 'OPERACION_INICIADA'
  | 'OPERACION_EXITOSA'
  | 'OPERACION_FALLIDA'
  | 'OPERACION_PARCIAL'
  | 'OPERACION_CANCELADA'
  | 'OPERACION_REINTENTADA'
  | 'OPERACION_CREADA'
  | 'OPERACION_RECUPERADA'
  | 'SINCRONIZACION_EXITOSA'
  | 'SINCRONIZACION_FALLIDA'
  | 'DESINCRONIZACION_DETECTADA'
  | 'HOJA_VISUALIZADA'
  | 'HOJA_GENERADA'
  | 'CUENTA_EXTERNA_VERIFICADA'
  | 'CUENTA_EXTERNA_VERIFICACION_FALLIDA'
  | 'CUENTA_EXTERNA_ADOPTADA';

export const ACCION_AUDITORIA: Record<AccionAuditoria, AppStatusStyle> = {
  PERFIL_HOMOLOGADO: { label: 'Perfil homologado', tone: 'neutral' },
  PERFIL_ACTUALIZADO: { label: 'Perfil actualizado', tone: 'neutral' },
  PERFIL_ACTIVADO: { label: 'Perfil activado', tone: 'neutral' },
  PERFIL_DESACTIVADO: { label: 'Perfil desactivado', tone: 'neutral' },
  PREALTA_CREADA: { label: 'Cuenta preparada', tone: 'info' },
  PREALTA_CANCELADA: { label: 'Preparación cancelada', tone: 'neutral' },
  CONTRASENA_GENERADA: { label: 'Contraseña generada', tone: 'neutral' },
  CREACION_AUTORIZADA: { label: 'Creación autorizada', tone: 'info' },
  CREACION_CANCELADA: { label: 'Creación cancelada', tone: 'neutral' },
  SECRET_CREADO: { label: 'Usuario creado en el router', tone: 'success' },
  SECRET_HABILITADO: { label: 'Usuario habilitado', tone: 'success' },
  SERVICIO_ACTIVADO: { label: 'Servicio activado', tone: 'success' },
  SERVICIO_REACTIVADO: { label: 'Servicio reactivado', tone: 'success' },
  SECRET_DESHABILITADO: { label: 'Usuario deshabilitado', tone: 'warning' },
  SERVICIO_SUSPENDIDO: { label: 'Servicio suspendido', tone: 'warning' },
  SESION_ACTIVA_REMOVIDA: { label: 'Sesión cortada', tone: 'warning' },
  DESINSTALACION_AUTORIZADA: { label: 'Baja autorizada', tone: 'info' },
  DESINSTALACION_RECHAZADA: { label: 'Baja rechazada', tone: 'neutral' },
  SECRET_ELIMINADO: { label: 'Usuario eliminado del router', tone: 'danger' },
  REAUTENTICACION_EXITOSA: { label: 'Contraseña confirmada', tone: 'neutral' },
  REAUTENTICACION_FALLIDA: { label: 'Contraseña rechazada', tone: 'danger' },
  OPERACION_INICIADA: { label: 'Operación iniciada', tone: 'info' },
  OPERACION_EXITOSA: { label: 'Operación terminada', tone: 'success' },
  OPERACION_FALLIDA: { label: 'Operación fallida', tone: 'danger' },
  OPERACION_PARCIAL: { label: 'Operación a medias', tone: 'warning' },
  OPERACION_CANCELADA: { label: 'Operación cancelada', tone: 'neutral' },
  OPERACION_REINTENTADA: { label: 'Operación reintentada', tone: 'info' },
  OPERACION_CREADA: { label: 'Operación creada', tone: 'neutral' },
  OPERACION_RECUPERADA: { label: 'Operación recuperada', tone: 'warning' },
  SINCRONIZACION_EXITOSA: { label: 'Sincronizado con el router', tone: 'success' },
  SINCRONIZACION_FALLIDA: { label: 'No se pudo sincronizar', tone: 'danger' },
  DESINCRONIZACION_DETECTADA: { label: 'Distinto al router', tone: 'warning' },
  HOJA_VISUALIZADA: { label: 'Credenciales vistas', tone: 'warning' },
  HOJA_GENERADA: { label: 'Hoja de credenciales', tone: 'neutral' },
  CUENTA_EXTERNA_VERIFICADA: { label: 'Usuario existente verificado', tone: 'info' },
  CUENTA_EXTERNA_VERIFICACION_FALLIDA: { label: 'Verificación fallida', tone: 'danger' },
  CUENTA_EXTERNA_ADOPTADA: { label: 'Usuario existente adoptado', tone: 'success' },
};

export type OrigenPppoe = 'OPERADOR' | 'SISTEMA' | 'COBRANZA_AUTOMATICA';

export const ORIGEN_PPPOE: Record<OrigenPppoe, string> = {
  OPERADOR: 'Una persona',
  SISTEMA: 'El sistema',
  COBRANZA_AUTOMATICA: 'Cobranza automática',
};

/** Un hecho de la bitácora PPPoE. */
export interface RegistroAuditoria {
  id: number;
  accion: AccionAuditoria;
  origen: OrigenPppoe;
  descripcion: string;
  creadoEn: string;
  estadoCuentaAnterior: string | null;
  estadoCuentaNuevo: string | null;
  usuarioPppoeSnapshot: string | null;
  perfilCodigoSnapshot: string | null;
  operadorNombreSnapshot: string | null;
  ipOrigen: string | null;
  instalacionId: number | null;
  desinstalacionId: number | null;
  cliente: { id: number; nombre: string; apellidos: string | null } | null;
  operador: Referencia | null;
  perfilHomologacion: { mikrotikRouter: Referencia; servicioInternet: Referencia } | null;
  operacion: { id: number; motivo: string | null; errorMensaje: string | null } | null;
}

export type AuditoriaPagina = Paginated<RegistroAuditoria>;

export interface AuditoriaFiltros {
  accion?: AccionAuditoria | null;
  origen?: OrigenPppoe | null;
  operadorId?: number | null;
  clienteId?: number | null;
  cuentaPppoeId?: number | null;
  fechaDesde?: string | null;
  fechaHasta?: string | null;
}

export interface AuditoriaQuery extends AuditoriaFiltros {
  page: number;
  limit: number;
  search?: string;
}

/** El servidor no busca textos más largos. */
export const BUSQUEDA_AUDITORIA_MAXIMA = 120;
