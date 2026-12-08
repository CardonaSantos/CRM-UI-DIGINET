import type { Notificacion } from '@nova/core/notificaciones';
import { notificacionColumns } from './notificacion.columns';

const nota = (cambios: Partial<Notificacion>) =>
  ({ id: 1, titulo: 'Corte', mensaje: 'm', categoria: 'COBRANZA', severidad: 'ALERTA', referencia: null, leida: false, ...cambios }) as Notificacion;

describe('columnas de notificaciones', () => {
  const columnas = notificacionColumns({ abrir: () => undefined, leer: () => undefined, descartar: () => undefined });
  const menu = (n: Notificacion) => {
    const acciones = columnas.find((c) => c.id === 'actions')?.meta?.actions as ((r: Notificacion) => { label: string; hidden?: boolean }[]) | undefined;
    return (acciones?.(n) ?? []).filter((a) => !a.hidden).map((a) => a.label);
  };

  it('ofrece abrir solo si sabemos adónde lleva y marcar como leída solo si está sin leer', () => {
    expect(menu(nota({}))).toEqual(['Marcar como leída', 'Descartar']);
    expect(menu(nota({ leida: true, referencia: { tipo: 'ClienteInternet', id: 3 } }))).toEqual(['Abrir', 'Descartar']);
  });
});
