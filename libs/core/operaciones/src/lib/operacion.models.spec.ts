import { formularioEvidencia, nombreCliente } from './operacion.models';

describe('piezas de operaciones', () => {
  it('arma el nombre sin apellidos vacíos', () => {
    expect(nombreCliente({ nombre: 'Rosa', apellidos: null })).toBe('Rosa');
  });

  it('la evidencia no envía una descripción vacía', () => {
    const form = formularioEvidencia({ archivo: new File(['x'], 'foto.jpg'), tipo: 'EQUIPO' });

    expect([...form.keys()]).toEqual(['file', 'tipo']);
  });
});
