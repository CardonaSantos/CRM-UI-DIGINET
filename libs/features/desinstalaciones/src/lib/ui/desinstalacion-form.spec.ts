import type { TecnicoAsignado } from '@nova/core/operaciones';
import { DESINSTALACION_VACIA, cambiosDeEquipo } from './desinstalacion-form';

const tecnico = (id: number, tecnicoId: number, esResponsable: boolean): TecnicoAsignado => ({
  id,
  tecnicoId,
  rol: esResponsable ? 'RESPONSABLE' : 'APOYO',
  esResponsable,
  tiempoMinutos: 30,
  observaciones: null,
  tecnicoNombreSnapshot: null,
  tecnico: null,
});

describe('cambiosDeEquipo', () => {
  it('al intercambiar responsable y apoyo quita a los dos y los reasigna con su tiempo', () => {
    const { quitar, asignar } = cambiosDeEquipo([tecnico(1, 10, true), tecnico(2, 20, false)], { ...DESINSTALACION_VACIA, responsableId: 20, apoyoIds: [10] });

    expect(quitar).toEqual([1, 2]);
    expect(asignar.map((t) => [t.tecnicoId, t.esResponsable, t.tiempoMinutos])).toEqual([
      [20, true, 30],
      [10, false, 30],
    ]);
  });

  it('no repite lo que el servidor ya tiene', () => {
    expect(cambiosDeEquipo([tecnico(1, 10, true)], { ...DESINSTALACION_VACIA, responsableId: 10 })).toEqual({ quitar: [], asignar: [] });
  });
});
