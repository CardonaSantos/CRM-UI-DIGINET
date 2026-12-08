import type { Cuota } from '../data-access/creditos.models';
import { vistasCreditos } from './credito-datos';
import { cuotasPorPagar, pagoCreditoBody, pagoCreditoInicial, saldoDeCuota } from './pago-credito-form';

const cuota = (id: number, estado: Cuota['estado'], montoPagado = 0): Cuota => ({
  id,
  numeroCuota: id,
  fechaVenc: '2026-12-15',
  montoCapital: 100,
  montoInteres: 20.1,
  montoTotal: 120.1,
  montoPagado,
  estado,
  moras: [],
});

describe('créditos', () => {
  it('«En curso» suma activos y en mora; «Todos», todo', () => {
    const v = vistasCreditos({ porEstado: { ACTIVO: 3, EN_MORA: 2, COMPLETADO: 5 }, total: 10 });
    expect(v.find((o) => o.value === 'curso')?.badge).toBe(5);
    expect(v.find((o) => o.value === 'todos')?.badge).toBe(10);
    expect(v.find((o) => o.value === 'CANCELADO')?.badge).toBe(0);
  });

  it('propone lo que falta de la cuota y no cuenta las pagadas', () => {
    const cuotas = [cuota(1, 'PAGADA', 120.1), cuota(2, 'PARCIAL', 20.05)];
    expect(cuotasPorPagar(cuotas).map((c) => c.id)).toEqual([2]);
    expect(saldoDeCuota(cuotas[1])).toBe(100.05);
    expect(pagoCreditoInicial(cuotas[1]).monto).toBe(100.05);
  });

  it('un pago de hoy no envía fecha y los textos vacíos no viajan', () => {
    const hoy = new Date(2026, 11, 7);
    const base = { ...pagoCreditoInicial(cuota(2, 'PENDIENTE'), hoy), referencia: '  ', observacion: ' nota ' };
    expect(pagoCreditoBody(base, hoy)).toEqual({ cuotaId: 2, monto: 120.1, metodoPago: 'EFECTIVO', fechaPago: undefined, referencia: undefined, observacion: 'nota' });
    expect(pagoCreditoBody({ ...base, fecha: new Date(2026, 11, 1) }, hoy).fechaPago).toBe('2026-12-01');
  });
});
