import type { Jornada, PuntoRecorrido } from '../data-access/tracking.models';
import {
  diaDe,
  ordenarPuntos,
  estadoJornada,
  formatMinutos,
} from './jornada-datos';

const jornada = (t: Partial<Jornada['tracking']>) =>
  ({
    tracking: {
      sesionesTotal: 1,
      sesionesExpiradas: 0,
      haySesionActiva: false,
      ...t,
    },
  }) as Jornada;

describe('datos de una jornada', () => {
  it('lee el día sin correrlo por la zona horaria', () => {
    expect(diaDe('2026-12-05T00:00:00.000Z')).toBe('2026-12-05');
    expect(formatMinutos(125)).toBe('2 h 5 min');
    expect(formatMinutos(60)).toBe('1 h');
    expect(formatMinutos(null)).toBe('—');
  });

  it('resume cómo quedó el seguimiento', () => {
    expect(estadoJornada(jornada({ haySesionActiva: true }))).toBe('EN_CURSO');
    expect(estadoJornada(jornada({ sesionesTotal: 0 }))).toBe(
      'SIN_SEGUIMIENTO',
    );
    expect(estadoJornada(jornada({ sesionesExpiradas: 1 }))).toBe('CON_CORTES');
    expect(estadoJornada(jornada({}))).toBe('COMPLETA');
  });

  it('ordena los puntos por hora de captura', () => {
    const p = (id: number, capturadoEn: string | null, recibidoEn: string) =>
      ({ id, capturadoEn, recibidoEn }) as PuntoRecorrido;
    const orden = ordenarPuntos([
      p(1, '2026-12-05T15:02:00Z', '2026-12-05T15:03:00Z'),
      p(2, null, '2026-12-05T15:01:00Z'),
      p(3, '2026-12-05T15:00:00Z', '2026-12-05T15:09:00Z'),
    ]);
    expect(orden.map((x) => x.id)).toEqual([3, 2, 1]);
  });
});
