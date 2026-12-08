import type { Campania, Envio } from '../data-access/campanas.models';
import { avisoCampania, motivoEnvio, vistasEnvios } from './campana-estado';

const campania = (estado: Campania['estado']) =>
  ({
    estado,
    totales: {
      total: 5,
      enviados: 2,
      pendientes: 1,
      fallidos: 1,
      sinConfirmar: 0,
      omitidos: 1,
    },
  }) as Campania;

describe('avance de una campaña', () => {
  it('avisa lo que falta solo si no ha terminado', () => {
    expect(avisoCampania(campania('INTERRUMPIDA'))).toContain('1 destino ');
    expect(avisoCampania(campania('COMPLETADA'))).toBeNull();
  });

  it('cuenta cada filtro y explica el motivo', () => {
    expect(vistasEnvios(campania('EN_CURSO')).map((v) => v.badge)).toEqual([
      5, 2, 1, 1, 0, 1,
    ]);
    expect(
      motivoEnvio({
        motivo: 'RECHAZADO_POR_PROVEEDOR',
        detalle: 'número no válido',
      } as Envio),
    ).toBe('WhatsApp lo rechazó: número no válido');
  });
});
