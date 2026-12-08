import { periodoFecha } from './factura.labels';

describe('periodo de factura', () => {
  it('se lee como el día 1 del mes, y lo que no es un periodo no se inventa', () => {
    expect(periodoFecha('202603')).toEqual(new Date(2026, 2, 1));
    expect(periodoFecha('202613')).toBeNull();
    expect(periodoFecha(null)).toBeNull();
  });
});
