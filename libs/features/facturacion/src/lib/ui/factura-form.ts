import { maxLength, validate, type SchemaPathTree } from '@angular/forms/signals';
import { formatMoney } from '@nova/app';
import { toDayString } from '@nova/shared/util';
import type { FacturaCambios, FacturaEdicion } from '../data-access/facturacion.models';
import { instanteDelDia } from './pago-form';

export interface FacturaValor {
  montoPago: number | null;
  fechaPagoEsperada: Date | null;
  detalleFactura: string;
}

export const FACTURA_VACIA: FacturaValor = { montoPago: null, fechaPagoEsperada: null, detalleFactura: '' };

export const facturaValor = (f: FacturaEdicion): FacturaValor => ({
  montoPago: f.montoPago,
  fechaPagoEsperada: f.fechaPagoEsperada ? new Date(f.fechaPagoEsperada) : null,
  detalleFactura: f.detalleFactura ?? '',
});

export const facturaReglas = (pagado: () => number, teniaFecha: () => boolean) => (p: SchemaPathTree<FacturaValor>) => {
  validate(p.montoPago, ({ value }) => {
    const monto = value();
    if (monto === null) return { kind: 'monto', message: 'Escribe el monto' };
    return monto < pagado() ? { kind: 'pagado', message: `No puede ser menor que lo ya pagado (${formatMoney(pagado())})` } : null;
  });
  // El servidor cambia la fecha, pero no la quita.
  validate(p.fechaPagoEsperada, ({ value }) => (!value() && teniaFecha() ? { kind: 'fecha', message: 'La factura necesita una fecha' } : null));
  maxLength(p.detalleFactura, 500, { message: 'Máximo 500 caracteres' });
};

const dia = (fecha: Date | null) => (fecha ? toDayString(fecha) : '');

/** Solo lo que cambió; `null` si no hay nada que guardar. */
export function facturaCambios(antes: FacturaValor, ahora: FacturaValor): FacturaCambios | null {
  const cambios: FacturaCambios = {};
  if (ahora.montoPago !== null && ahora.montoPago !== antes.montoPago) cambios.montoPago = ahora.montoPago;
  if (ahora.fechaPagoEsperada && dia(ahora.fechaPagoEsperada) !== dia(antes.fechaPagoEsperada)) {
    cambios.fechaPagoEsperada = instanteDelDia(ahora.fechaPagoEsperada);
  }
  if (ahora.detalleFactura.trim() !== antes.detalleFactura.trim()) cambios.detalleFactura = ahora.detalleFactura.trim();
  return Object.keys(cambios).length ? cambios : null;
}
