import { lineaOperaciones, vistasCuentas } from './cuenta-datos';

describe('datos de una cuenta PPPoE', () => {
  it('las vistas muestran su contador', () => {
    const porEstado = { ACTIVA: 7, SUSPENDIDA: 2, PENDIENTE_ACTIVACION: 0, ERROR: 0 } as never;
    expect(vistasCuentas({ porEstado, total: 9 }).map((v) => v.badge)).toEqual([9, 7, 2, 0, 0]);
  });

  it('una operación fallida dice por qué y quién', () => {
    const [item] = lineaOperaciones([
      { id: 1, tipo: 'SUSPENDER_SERVICIO', estado: 'FALLIDA', origen: 'SISTEMA', numeroIntento: 2, motivo: null, errorMensaje: 'Sin respuesta', creadoEn: '2026-12-04T10:00:00.000Z', iniciadoPor: null },
    ]);
    expect(item.tone).toBe('danger');
    expect(item.description).toBe('Sin respuesta · Intento 2 · El sistema');
  });
});
