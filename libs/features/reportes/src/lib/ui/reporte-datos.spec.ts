import { diasDe, periodoDe, sinVacios } from './reporte-datos';

describe('reporte-datos', () => {
  it('no manda campos vacíos, pero sí el cero', () => {
    expect(sinVacios({ a: '', b: null, c: undefined, d: [], e: false, f: 0, g: ['x'], h: 'y' })).toEqual({ f: 0, g: ['x'], h: 'y' });
  });

  it('arma el periodo YYYYMM y los días sin pasar por UTC', () => {
    expect(periodoDe(new Date(2026, 0, 15))).toBe('202601');
    expect(periodoDe(null)).toBeUndefined();
    expect(diasDe([new Date(2026, 11, 1), new Date(2026, 11, 7)])).toEqual({ desde: '2026-12-01', hasta: '2026-12-07' });
    expect(diasDe(null)).toEqual({});
  });
});
