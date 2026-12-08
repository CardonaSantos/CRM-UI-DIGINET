import { required, type SchemaPathTree } from '@angular/forms/signals';
import { type MetodoCobro, reglasDeCobro } from '@nova/core/facturacion';
import { toDayString } from '@nova/shared/util';
import type { PagoNuevo } from '../data-access/facturacion.models';

export interface PagoValor {
  montoPagado: number | null;
  metodoPago: MetodoCobro;
  numeroBoleta: string;
  fecha: Date | null;
}

export const pagoInicial = (saldo: number, hoy = new Date()): PagoValor => ({
  montoPagado: saldo > 0 ? saldo : null,
  metodoPago: 'EFECTIVO',
  numeroBoleta: '',
  fecha: new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()),
});

/** Mediodía local de un día: con solo el día, el servidor guardaría el anterior. */
export const instanteDelDia = (dia: Date): string => new Date(dia.getFullYear(), dia.getMonth(), dia.getDate(), 12).toISOString();

export const pagoReglas = (saldo: () => number) => (p: SchemaPathTree<PagoValor>) => {
  reglasDeCobro(p, saldo);
  required(p.fecha, { message: 'Elige la fecha del pago' });
};

/** Hoy no envía fecha: el servidor pone el momento exacto. La boleta solo va en depósitos. */
export function pagoBody(v: PagoValor, factura: { id: number; clienteId: number }, hoy = new Date()): PagoNuevo {
  const dia = v.fecha ?? hoy;
  return {
    facturaInternetId: factura.id,
    clienteId: factura.clienteId,
    montoPagado: v.montoPagado ?? 0,
    metodoPago: v.metodoPago,
    numeroBoleta: v.metodoPago === 'DEPOSITO' ? v.numeroBoleta.trim() : undefined,
    fechaPago: toDayString(dia) === toDayString(hoy) ? undefined : instanteDelDia(dia),
  };
}
