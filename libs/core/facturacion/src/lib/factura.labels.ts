import type { AppStatusStyle } from '@nova/app';

export const ESTADOS_FACTURA = ['PENDIENTE', 'PARCIAL', 'VENCIDA', 'PAGADA', 'ANULADA'] as const;
export type EstadoFactura = (typeof ESTADOS_FACTURA)[number];

export const ESTADO_FACTURA: Record<EstadoFactura, AppStatusStyle> = {
  PENDIENTE: { label: 'Pendiente', tone: 'warning' },
  PARCIAL: { label: 'Pago parcial', tone: 'info' },
  VENCIDA: { label: 'Vencida', tone: 'danger' },
  PAGADA: { label: 'Pagada', tone: 'success' },
  ANULADA: { label: 'Anulada', tone: 'neutral' },
};

/** Los pagos antiguos pueden traer valores que ya no se ofrecen al cobrar. */
export const METODO_PAGO: Record<string, string> = {
  EFECTIVO: 'Efectivo',
  TARJETA: 'Tarjeta',
  DEPOSITO: 'Depósito',
  TRANSFERENCIA: 'Transferencia',
  PAYPAL: 'PayPal',
  PENDIENTE: 'Pendiente',
  OTRO: 'Otro',
};

/** Los que se ofrecen al cobrar. */
export const METODOS_COBRO = ['EFECTIVO', 'DEPOSITO', 'TARJETA', 'PAYPAL', 'OTRO'] as const;
export type MetodoCobro = (typeof METODOS_COBRO)[number];

/** Raíces de las claves de consulta: una factura o un pago cambian también la ficha del cliente, y al revés. */
export const FACTURAS_KEY = ['facturas'] as const;
export const CLIENTES_KEY = ['clientes'] as const;

/** El periodo de una factura (`YYYYMM`) como el día 1 de ese mes; `null` si no se entiende. */
export function periodoFecha(periodo: string | null | undefined): Date | null {
  const m = /^(\d{4})(0[1-9]|1[0-2])$/.exec(periodo ?? '');
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, 1) : null;
}
