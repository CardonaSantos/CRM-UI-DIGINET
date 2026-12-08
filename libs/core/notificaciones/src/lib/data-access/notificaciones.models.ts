import type { NotificacionEnVivo } from '@nova/core/realtime';
import type { ListQuery } from '@nova/shared/models';

export const CATEGORIAS_NOTIFICACION = ['SISTEMA', 'FACTURACION', 'COBRANZA', 'SOPORTE', 'RUTA_COBRO', 'CLIENTE', 'BOT', 'OTROS'] as const;
export type CategoriaNotificacion = (typeof CATEGORIAS_NOTIFICACION)[number];

export const SEVERIDADES_NOTIFICACION = ['INFO', 'EXITO', 'ALERTA', 'ERROR', 'CRITICA'] as const;
export type SeveridadNotificacion = (typeof SEVERIDADES_NOTIFICACION)[number];

export type Notificacion = NotificacionEnVivo;

/** La ruta ordena solo por fecha: `sortDir`. `desde` y `hasta` son días `YYYY-MM-DD`. */
export interface NotificacionesQuery extends Omit<ListQuery, 'sortBy'> {
  categorias?: CategoriaNotificacion[];
  severidades?: SeveridadNotificacion[];
  noLeidas?: boolean;
  desde?: string;
  hasta?: string;
}
