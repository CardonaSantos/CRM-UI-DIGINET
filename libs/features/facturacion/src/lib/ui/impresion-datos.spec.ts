import type { FacturaImpresion } from '../data-access/facturacion.models';
import { conceptoRecibo, pagadaDeUna } from './impresion-datos';

describe('Recibo', () => {
  it('dice el mes pagado en vez del precio y la fecha, y solo resume si un pago la cubrió', () => {
    const detalleFactura = 'Pago por suscripción, plan Q200 (Desconocida), precio: 200 Fecha: 5 de enero 2025';
    expect(conceptoRecibo({ detalleFactura, periodo: '202502' })).toBe('Pago por suscripción, plan Q200 (Desconocida), del mes de febrero 2025');
    const factura = { estadoFacturaInternet: 'PAGADA', saldoPendiente: 0, pagos: [{}] } as FacturaImpresion;
    expect(pagadaDeUna(factura)).toBe(true);
    expect(pagadaDeUna({ ...factura, saldoPendiente: 50 })).toBe(false);
  });
});
