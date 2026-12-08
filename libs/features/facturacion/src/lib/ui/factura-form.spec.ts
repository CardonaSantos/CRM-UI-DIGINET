import { describe, expect, it } from 'vitest';
import { facturaCambios, type FacturaValor } from './factura-form';
import { pagoBody, pagoInicial } from './pago-form';

describe('Pago', () => {
  const hoy = new Date(2026, 11, 3, 15, 30);
  const factura = { id: 7, clienteId: 4 };

  it('de hoy no envía fecha, y la boleta solo va en depósitos', () => {
    const body = pagoBody({ ...pagoInicial(125.5, hoy), numeroBoleta: 'sobra' }, factura, hoy);
    expect(JSON.parse(JSON.stringify(body))).toEqual({ facturaInternetId: 7, clienteId: 4, montoPagado: 125.5, metodoPago: 'EFECTIVO' });
  });

  it('de otro día va al mediodía, para que no cambie de fecha', () => {
    const body = pagoBody({ montoPagado: 10, metodoPago: 'DEPOSITO', numeroBoleta: ' 88 ', fecha: new Date(2026, 11, 1) }, factura, hoy);
    expect(body.numeroBoleta).toBe('88');
    expect(new Date(body.fechaPago ?? '').getDate()).toBe(1);
    expect(new Date(body.fechaPago ?? '').getHours()).toBe(12);
  });
});

describe('Editar factura', () => {
  const antes: FacturaValor = { montoPago: 200, fechaPagoEsperada: new Date(2026, 11, 10, 6), detalleFactura: 'Internet' };

  it('sin cambios no hay nada que guardar (la hora no cuenta)', () => {
    expect(facturaCambios(antes, { ...antes, fechaPagoEsperada: new Date(2026, 11, 10) })).toBeNull();
  });

  it('solo viaja lo cambiado, y el detalle puede quedar vacío', () => {
    expect(facturaCambios(antes, { ...antes, montoPago: 150, detalleFactura: ' ' })).toEqual({ montoPago: 150, detalleFactura: '' });
  });
});
