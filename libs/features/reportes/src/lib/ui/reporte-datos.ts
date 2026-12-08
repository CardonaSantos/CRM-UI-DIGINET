import type { AppDateRangeValue } from '@nova/app';
import { toDayString } from '@nova/shared/util';

export interface Opcion<T = string> {
  value: T;
  label: string;
}

export const AGRUPACIONES_TICKET: Opcion[] = [
  { value: 'AUTO', label: 'Automática' },
  { value: 'DIA', label: 'Por día' },
  { value: 'SEMANA', label: 'Por semana' },
  { value: 'MES', label: 'Por mes' },
];

/** Los estados que el servidor ofrece hoy; `PENDIENTE_REVISION` es lo que la bandeja llama «En revisión». */
export const ESTADOS_TICKET_REPORTE: Opcion[] = [
  { value: 'ABIERTA', label: 'Abierto' },
  { value: 'EN_PROCESO', label: 'En proceso' },
  { value: 'PENDIENTE_REVISION', label: 'En revisión' },
  { value: 'RESUELTA', label: 'Resuelto' },
  { value: 'CANCELADA', label: 'Cancelado' },
];

export const MODOS_FECHA_TICKET: Opcion[] = [
  { value: 'APERTURA', label: 'Abiertos en esos días' },
  { value: 'CIERRE', label: 'Resueltos o cerrados en esos días' },
  { value: 'ACTUALIZACION', label: 'Actualizados en esos días' },
  { value: 'ACTIVIDAD', label: 'Con cualquier actividad en esos días' },
];

export const METODOS_PAGO_REPORTE: Opcion[] = [
  { value: 'EFECTIVO', label: 'Efectivo' },
  { value: 'TARJETA', label: 'Tarjeta' },
  { value: 'DEPOSITO', label: 'Depósito' },
  { value: 'PAYPAL', label: 'PayPal' },
  { value: 'PENDIENTE', label: 'Pendiente' },
  { value: 'OTRO', label: 'Otro' },
];

export const ORIGENES_PAGO_REPORTE: Opcion[] = [
  { value: 'RUTA', label: 'Ruta de cobro' },
  { value: 'OFICINA', label: 'Oficina' },
  { value: 'TRANSFERENCIA', label: 'Transferencia' },
  { value: 'EN_LINEA', label: 'En línea' },
];

/** Un campo vacío no se manda: nada de `''`, `null` ni arreglos vacíos. */
export function sinVacios<T extends object>(valores: T): T {
  const limpio: Record<string, unknown> = {};
  for (const [clave, valor] of Object.entries(valores)) {
    if (valor === null || valor === undefined || valor === '' || valor === false) continue;
    if (Array.isArray(valor) && valor.length === 0) continue;
    limpio[clave] = valor;
  }
  return limpio as T;
}

export function diasDe(rango: AppDateRangeValue): { desde?: string; hasta?: string } {
  return rango ? { desde: toDayString(rango[0]), hasta: toDayString(rango[1]) } : {};
}

/** `Date` → periodo `YYYYMM` del servidor. */
export function periodoDe(mes: Date | null): string | undefined {
  return mes ? `${mes.getFullYear()}${String(mes.getMonth() + 1).padStart(2, '0')}` : undefined;
}

