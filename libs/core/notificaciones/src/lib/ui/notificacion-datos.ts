import type { AppTone } from '@nova/app';
import { formatDateTime } from '@nova/app';
import type {
  CategoriaNotificacion,
  Notificacion,
  SeveridadNotificacion,
} from '../data-access/notificaciones.models';

export const CATEGORIA_NOTIFICACION: Record<CategoriaNotificacion, string> = {
  SISTEMA: 'Sistema',
  FACTURACION: 'Facturación',
  COBRANZA: 'Cobranza',
  SOPORTE: 'Soporte',
  RUTA_COBRO: 'Rutas de cobro',
  CLIENTE: 'Clientes',
  BOT: 'Bot',
  OTROS: 'Otros',
};

export const SEVERIDAD_NOTIFICACION: Record<SeveridadNotificacion, { label: string; tone: AppTone; icon: string }> = {
  INFO: { label: 'Informativa', tone: 'info', icon: 'lucideInfo' },
  EXITO: { label: 'Éxito', tone: 'success', icon: 'lucideCircleCheck' },
  ALERTA: { label: 'Alerta', tone: 'warning', icon: 'lucideTriangleAlert' },
  ERROR: { label: 'Error', tone: 'danger', icon: 'lucideCircleAlert' },
  CRITICA: { label: 'Crítica', tone: 'danger', icon: 'lucideOctagonAlert' },
};

/** Adónde lleva cada tipo de referencia que manda el servidor. Un tipo desconocido no lleva a ningún lado. */
const RUTA_POR_REFERENCIA: Record<string, (id: number) => string> = {
  LoteCorte: (id) => `/cobranza/lotes/${id}`,
  ClienteInternet: (id) => `/clientes/${id}`,
  TICKET_SOPORTE: (id) => `/tickets/${id}`,
  FACTURACION_ZONA: (id) => `/facturacion-zona/${id}/editar`,
};

/** El campo `ruta` del servidor no se usa: puede ser una ruta de otra interfaz. */
export function rutaDeNotificacion(n: Pick<Notificacion, 'referencia'>): string | null {
  const ref = n.referencia;
  return ref ? (RUTA_POR_REFERENCIA[ref.tipo]?.(ref.id) ?? null) : null;
}

/** «hace 5 min», «hace 3 h» o la fecha completa si pasó más de un día. */
export function tiempoRelativo(iso: string, ahora = Date.now()): string {
  const min = Math.max(0, Math.floor((ahora - Date.parse(iso)) / 60_000));
  if (min < 1) return 'ahora';
  if (min < 60) return `hace ${min} min`;
  if (min < 24 * 60) return `hace ${Math.floor(min / 60)} h`;
  return formatDateTime(iso);
}
