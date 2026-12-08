import { type SchemaPath, maxLength, validate } from '@angular/forms/signals';
import type { MetodoCobro } from './factura.labels';

/** Lo que comparten el pago desde la factura y el cobro en ruta. */
export interface PagoBase {
  facturaInternetId: number;
  clienteId: number;
  montoPagado: number;
  metodoPago: MetodoCobro;
  /** Obligatorio en depósito. */
  numeroBoleta?: string;
}

/** Monto mayor que cero y sin pasar del saldo; el depósito exige boleta. */
export function reglasDeCobro(
  campos: { montoPagado: SchemaPath<number | null>; metodoPago: SchemaPath<MetodoCobro>; numeroBoleta: SchemaPath<string> },
  saldo: () => number,
): void {
  validate(campos.montoPagado, ({ value }) => {
    const monto = value();
    if (monto === null || monto <= 0) return { kind: 'monto', message: 'Escribe cuánto se pagó' };
    return monto > saldo() ? { kind: 'saldo', message: 'No puede superar el saldo pendiente' } : null;
  });
  validate(campos.numeroBoleta, ({ value, valueOf }) =>
    valueOf(campos.metodoPago) === 'DEPOSITO' && !value().trim() ? { kind: 'boleta', message: 'El depósito necesita número de boleta' } : null,
  );
  maxLength(campos.numeroBoleta, 100, { message: 'Máximo 100 caracteres' });
}
