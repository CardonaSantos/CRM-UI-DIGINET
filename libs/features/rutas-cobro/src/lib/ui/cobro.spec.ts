import type { ClienteEnCobro } from '../data-access/rutas-cobro.models';
import { cobroBody, cobroInicial } from './cobro-form';
import { clientesDe } from './cobro-vistas';

const cliente = (nombreCompleto: string, saldoPendiente: number, cobradoEnRuta: number) =>
  ({ nombreCompleto, saldoPendiente, cobradoEnRuta, direccion: null, telefono: null, contactoReferencia: { nombre: null, telefono: null } }) as ClienteEnCobro;

describe('Cobro en ruta', () => {
  it('faltan los que deben y no han pagado; la búsqueda mira toda la ruta y sin tildes', () => {
    const todos = [cliente('Ana', 100, 0), cliente('José', 50, 25), cliente('Luis', 0, 0)];
    expect(clientesDe(todos, 'faltan', '').map((c) => c.nombreCompleto)).toEqual(['Ana']);
    expect(clientesDe(todos, 'faltan', 'jose').map((c) => c.nombreCompleto)).toEqual(['José']);
  });

  it('la boleta solo viaja en depósitos', () => {
    const valor = { ...cobroInicial(), facturaId: 9, montoPagado: 10, numeroBoleta: ' A1 ' };
    expect(cobroBody(valor, 1, 2).numeroBoleta).toBeUndefined();
    expect(cobroBody({ ...valor, metodoPago: 'DEPOSITO' }, 1, 2).numeroBoleta).toBe('A1');
  });
});
