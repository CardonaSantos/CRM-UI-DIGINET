import type { DesinstalacionDetalle } from '../data-access/desinstalaciones.models';
import { avisoDe } from './desinstalacion-aviso';

function detalle(datos: Partial<Record<keyof DesinstalacionDetalle, unknown>>): DesinstalacionDetalle {
  return { estado: 'EN_PROCESO', bajaConfirmada: true, requiereRetiroEquipo: true, acciones: { completar: { habilitada: true, motivo: null } }, ...datos } as DesinstalacionDetalle;
}

describe('aviso de la desinstalación', () => {
  it('cortado con equipo por retirar lo dice', () => {
    expect(avisoDe(detalle({}))?.texto).toContain('Falta retirar el equipo');
  });

  it('si la baja no se confirmó, advierte con el motivo del servidor', () => {
    const acciones = { completar: { habilitada: false, motivo: 'Recupera la operación' } };

    expect(avisoDe(detalle({ bajaConfirmada: false, acciones }))).toEqual({ tono: 'warning', texto: 'Recupera la operación' });
  });

  it('cerrada no avisa', () => {
    expect(avisoDe(detalle({ estado: 'COMPLETADA' }))).toBeNull();
  });
});
