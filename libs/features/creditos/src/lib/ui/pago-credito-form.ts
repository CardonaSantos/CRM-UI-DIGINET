import { type SchemaPathTree, maxLength, required, validate } from '@angular/forms/signals';
import { toDayString } from '@nova/shared/util';
import type { Cuota, PagoNuevo } from '../data-access/creditos.models';

export interface PagoCreditoValor {
  cuotaId: number | null;
  monto: number | null;
  metodoPago: string;
  referencia: string;
  observacion: string;
  fecha: Date | null;
}

/** Lo que falta de una cuota, para proponerlo y para no pasarse. */
export const saldoDeCuota = (c: Cuota): number => Math.round((c.montoTotal - c.montoPagado) * 100) / 100;

/** Cuotas que todavía reciben pagos, en orden. */
export const cuotasPorPagar = (cuotas: readonly Cuota[]): Cuota[] => cuotas.filter((c) => c.estado !== 'PAGADA');

export const pagoCreditoInicial = (cuota: Cuota | null, hoy = new Date()): PagoCreditoValor => ({
  cuotaId: cuota?.id ?? null,
  monto: cuota ? saldoDeCuota(cuota) : null,
  metodoPago: 'EFECTIVO',
  referencia: '',
  observacion: '',
  fecha: new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()),
});

export const pagoCreditoReglas = (cuotas: () => readonly Cuota[]) => (p: SchemaPathTree<PagoCreditoValor>) => {
  required(p.cuotaId, { message: 'Elige la cuota' });
  validate(p.monto, ({ value, valueOf }) => {
    const monto = value();
    if (monto === null || monto <= 0) return { kind: 'monto', message: 'Escribe cuánto se pagó' };
    const cuota = cuotas().find((c) => c.id === valueOf(p.cuotaId));
    return cuota && monto > saldoDeCuota(cuota) ? { kind: 'saldo', message: 'No puede superar lo que falta de la cuota' } : null;
  });
  required(p.fecha, { message: 'Elige la fecha del pago' });
  maxLength(p.referencia, 100, { message: 'Máximo 100 caracteres' });
  maxLength(p.observacion, 500, { message: 'Máximo 500 caracteres' });
};

/** Hoy no envía fecha: el servidor pone el día de hoy. Los textos vacíos no viajan. */
export function pagoCreditoBody(v: PagoCreditoValor, hoy = new Date()): PagoNuevo {
  const dia = v.fecha ?? hoy;
  return {
    cuotaId: v.cuotaId ?? 0,
    monto: v.monto ?? 0,
    metodoPago: v.metodoPago,
    fechaPago: toDayString(dia) === toDayString(hoy) ? undefined : toDayString(dia),
    referencia: v.referencia.trim() || undefined,
    observacion: v.observacion.trim() || undefined,
  };
}
