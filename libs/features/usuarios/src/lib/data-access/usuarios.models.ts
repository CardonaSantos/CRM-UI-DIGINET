import type { AppOption, AppStatusStyle } from '@nova/app';
import { ROL_USUARIO_LABEL, RolUsuario } from '@nova/core/auth';
import type { ListQuery } from '@nova/shared/models';

/** Los siete roles, en el orden en que se ofrecen. */
export const ROLES_USUARIO = Object.values(RolUsuario);

/** Etiqueta y tono de cada rol (la etiqueta es la de la sesión, para que no haya dos). */
export const ROL_USUARIO: Record<RolUsuario, AppStatusStyle> = {
  [RolUsuario.SUPER_ADMIN]: { label: ROL_USUARIO_LABEL[RolUsuario.SUPER_ADMIN], tone: 'info' },
  [RolUsuario.ADMIN]: { label: ROL_USUARIO_LABEL[RolUsuario.ADMIN], tone: 'info' },
  [RolUsuario.COORDINADOR_OPERACIONES]: { label: ROL_USUARIO_LABEL[RolUsuario.COORDINADOR_OPERACIONES], tone: 'info' },
  [RolUsuario.OFICINA]: { label: ROL_USUARIO_LABEL[RolUsuario.OFICINA], tone: 'neutral' },
  [RolUsuario.TIENDA]: { label: ROL_USUARIO_LABEL[RolUsuario.TIENDA], tone: 'neutral' },
  [RolUsuario.TECNICO]: { label: ROL_USUARIO_LABEL[RolUsuario.TECNICO], tone: 'neutral' },
  [RolUsuario.COBRADOR]: { label: ROL_USUARIO_LABEL[RolUsuario.COBRADOR], tone: 'neutral' },
};

export const ESTADOS_USUARIO = ['ACTIVO', 'INACTIVO', 'ELIMINADO'] as const;
export type EstadoUsuario = (typeof ESTADOS_USUARIO)[number];

export const ESTADO_USUARIO: Record<EstadoUsuario, AppStatusStyle> = {
  ACTIVO: { label: 'Activo', tone: 'success' },
  INACTIVO: { label: 'Inactivo', tone: 'neutral' },
  ELIMINADO: { label: 'Eliminado', tone: 'danger' },
};

/** Opciones de los combos de rol y estado, con la misma etiqueta que el badge. */
export const ROL_OPCIONES: readonly AppOption<RolUsuario>[] = ROLES_USUARIO.map((rol) => ({
  value: rol,
  label: ROL_USUARIO_LABEL[rol],
}));
export const ESTADO_OPCIONES: readonly AppOption<EstadoUsuario>[] = ESTADOS_USUARIO.map((estado) => ({
  value: estado,
  label: ESTADO_USUARIO[estado].label ?? estado,
}));

/** Lo que devuelven crear, editar, activar, desactivar, eliminar y restaurar. */
export interface UsuarioGuardado {
  id: number;
  nombre: string;
  correo: string;
  telefono: string | null;
  rol: RolUsuario;
  estado: EstadoUsuario;
  creadoEn: string;
  actualizadoEn: string;
  eliminadoEn: string | null;
}

/** Fila de `GET /usuarios`. */
export interface Usuario extends UsuarioGuardado {
  avatarUrl: string | null;
}

/** `GET /usuarios/:id`: la fila más la portada y las sesiones abiertas. */
export interface UsuarioDetalle extends Usuario {
  portadaUrl: string | null;
  sesionesActivas: number;
}

export interface UsuarioBody {
  nombre: string;
  correo: string;
  telefono?: string;
  rol: RolUsuario;
  contrasena: string;
}

/** Solo lo que cambia; `telefono: null` lo quita. */
export interface UsuarioCambios {
  nombre?: string;
  correo?: string;
  telefono?: string | null;
  rol?: RolUsuario;
}

export const USUARIO_ORDEN = ['nombre', 'correo', 'rol', 'creadoEn'] as const;
export type UsuarioOrden = (typeof USUARIO_ORDEN)[number];

export interface UsuariosQuery extends ListQuery<UsuarioOrden> {
  roles?: RolUsuario[];
  estados?: EstadoUsuario[];
}

/** Contraseña nueva: `contrasenaActual` es la de quien la cambia, no la del afectado. */
export interface ContrasenaBody {
  contrasenaActual: string;
  contrasenaNueva: string;
}

export interface ContrasenaCambiada {
  sesionesCerradas: number;
}

/** El usuario ya no está donde se le buscó. */
export const USUARIO_DESAPARECIDO: readonly string[] = ['USUARIO_NO_ENCONTRADO'];
/** Alguien lo cambió antes: se recarga en vez de insistir. */
export const USUARIO_CAMBIADO: readonly string[] = ['USUARIO_MODIFICADO', 'USUARIO_ELIMINADO', 'USUARIO_NO_ELIMINADO'];
/** Al restaurar, el correo ya lo usa otra cuenta: hay que elegir uno nuevo. */
export const USUARIO_CORREO_EN_USO = 'USUARIO_CORREO_EN_USO';

/** Lo que muestra y edita "Mi perfil". */
export interface MiPerfil {
  id: number;
  nombre: string;
  correo: string;
  telefono: string | null;
  rol: RolUsuario;
  perfil: {
    bio: string | null;
    avatarUrl: string | null;
    portadaUrl: string | null;
    notificarWhatsApp: boolean;
    notificarPush: boolean;
    notificarSonido: boolean;
  };
}

export interface MiPerfilCambios {
  nombre?: string;
  telefono?: string | null;
  bio?: string | null;
  notificarWhatsApp?: boolean;
  notificarPush?: boolean;
  notificarSonido?: boolean;
}

export type ImagenPerfil = 'avatar' | 'portada';

/** Fila de `GET /auth/sesiones`. */
export interface SesionAbierta {
  id: string;
  /** Es la que está usando esta pestaña. */
  actual: boolean;
  plataforma: 'WEB' | 'ANDROID';
  instalacionId: string | null;
  ip: string | null;
  userAgent: string | null;
  creadaEn: string;
  ultimaActividadEn: string;
  expiraInactividadEn: string;
  expiraAbsolutaEn: string;
}
