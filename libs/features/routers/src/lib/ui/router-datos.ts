import type { AppTone } from '@nova/app';
import type {
  ContadoresCuentas,
  RouterBody,
  RouterCambios,
  RouterMikrotik,
} from '../data-access/routers.models';

export interface RouterValue {
  nombre: string;
  host: string;
  sshPort: number | null;
  usuario: string;
  password: string;
  descripcion: string;
}

export const ESTADO_ROUTER: Record<
  'activo' | 'retirado',
  { label: string; tone: AppTone }
> = {
  activo: { label: 'Activo', tone: 'success' },
  retirado: { label: 'Retirado', tone: 'neutral' },
};

/** Al retirarlo, el servidor le agrega `[DESACTIVADO-01]`: el estado ya lo dice. */
export const nombreVisible = (r: Pick<RouterMikrotik, 'nombre'>) =>
  r.nombre.replace(/\s+\[DESACTIVADO-\d+\]$/, '');

export function routerValue(r: RouterMikrotik | null): RouterValue {
  return {
    nombre: r?.nombre ?? '',
    host: r?.host ?? '',
    sshPort: r?.sshPort ?? 22,
    usuario: r?.usuario ?? '',
    password: '',
    descripcion: r?.descripcion ?? '',
  };
}

/** La contraseña va tal cual se escribió. */
export function routerBody(empresaId: number, v: RouterValue): RouterBody {
  const descripcion = v.descripcion.trim();
  return {
    empresaId,
    nombre: v.nombre.trim(),
    host: v.host.trim(),
    sshPort: v.sshPort ?? 22,
    usuario: v.usuario.trim(),
    password: v.password,
    ...(descripcion && { descripcion }),
  };
}

/** Solo lo que cambió; la contraseña vacía conserva la actual. */
export function routerCambios(
  r: RouterMikrotik,
  v: RouterValue,
): RouterCambios {
  const nombre = v.nombre.trim();
  const host = v.host.trim();
  const usuario = v.usuario.trim();
  const descripcion = v.descripcion.trim() || null;
  const cambios: RouterCambios = {};
  if (nombre !== r.nombre) cambios.nombre = nombre;
  if (host !== r.host) cambios.host = host;
  if (v.sshPort !== null && v.sshPort !== r.sshPort)
    cambios.sshPort = v.sshPort;
  if (usuario !== r.usuario) cambios.usuario = usuario;
  if (v.password) cambios.password = v.password;
  if (descripcion !== r.descripcion) cambios.descripcion = descripcion;
  return cambios;
}

/** Misma regla que el servidor: a dónde y con qué se conecta. */
export const cambiaConexion = (c: RouterCambios) =>
  c.host !== undefined ||
  c.sshPort !== undefined ||
  c.usuario !== undefined ||
  c.password !== undefined;

export function avisoRetiro(
  nombre: string,
  contadores: ContadoresCuentas | null,
): string {
  const base = `«${nombre}» deja de estar disponible. Su historial se conserva y se puede reactivar.`;
  if (!contadores)
    return `${base} Si tiene cuentas PPPoE, no se podrán suspender ni reactivar mientras esté retirado.`;
  const cuentas =
    contadores.total -
    (contadores.porEstado['ELIMINADA'] ?? 0) -
    (contadores.porEstado['CANCELADA'] ?? 0);
  if (cuentas <= 0) return `${base} No tiene cuentas PPPoE vigentes.`;
  const sujeto =
    cuentas === 1
      ? 'Tiene 1 cuenta PPPoE que no se podrá'
      : `Tiene ${cuentas} cuentas PPPoE que no se podrán`;
  return `${base} ${sujeto} suspender ni reactivar mientras esté retirado.`;
}
