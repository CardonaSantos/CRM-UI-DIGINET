import { signal } from '@angular/core';
import { form, validate } from '@angular/forms/signals';
import { type MetodoCobro, reglasDeCobro } from '@nova/core/facturacion';
import type { ClienteEnCobro, CobroDeRuta, FacturaPorCobrar } from '../data-access/rutas-cobro.models';

export interface CobroValor {
  facturaId: number | null;
  montoPagado: number | null;
  metodoPago: MetodoCobro;
  numeroBoleta: string;
}

/** Propone la factura que se le pase (la más vieja) y su saldo completo, en efectivo. */
export const cobroInicial = (factura?: FacturaPorCobrar): CobroValor => ({
  facturaId: factura?.id ?? null,
  montoPagado: factura?.saldoPendiente ?? null,
  metodoPago: 'EFECTIVO',
  numeroBoleta: '',
});

export function cobroForm(cliente: () => ClienteEnCobro | null) {
  const model = signal<CobroValor>(cobroInicial());
  const buscar = (id: number | null) => cliente()?.facturas.find((f) => f.id === id);
  const f = form(model, (p) => {
    validate(p.facturaId, ({ value }) => (buscar(value()) ? null : { kind: 'factura', message: 'Elige una factura con saldo' }));
    reglasDeCobro(p, () => buscar(model().facturaId)?.saldoPendiente ?? Number.POSITIVE_INFINITY);
  });
  return { model, f, factura: () => buscar(model().facturaId) };
}

/** La boleta solo va en depósitos. */
export function cobroBody(v: CobroValor, rutaId: number, clienteId: number): CobroDeRuta {
  return {
    rutaId,
    clienteId,
    facturaInternetId: v.facturaId ?? 0,
    montoPagado: v.montoPagado ?? 0,
    metodoPago: v.metodoPago,
    numeroBoleta: v.metodoPago === 'DEPOSITO' ? v.numeroBoleta.trim() : undefined,
  };
}
