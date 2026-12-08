import { vistasOperaciones } from './operacion-datos';

describe('vistas de operaciones', () => {
  it('cada vista suma sus estados', () => {
    const porEstado = { PENDIENTE: 1, AUTORIZADA: 0, EJECUTANDO: 2, EXITOSA: 9, PARCIAL: 1, FALLIDA: 3, CANCELADA: 0 };
    expect(vistasOperaciones({ porEstado, total: 16 }).map((v) => v.badge)).toEqual([16, 4, 3, 9, 0]);
    expect(vistasOperaciones(undefined)[1].badge).toBeUndefined();
  });
});
