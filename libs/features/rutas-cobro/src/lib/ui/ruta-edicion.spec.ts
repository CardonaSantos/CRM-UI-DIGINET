import type { RutaDetalle } from '../data-access/rutas-cobro.models';
import { rutaCambios, rutaValue } from './ruta-form';
import { crearSeleccion, elegidoDeRuta } from './ruta-seleccion';

const cliente = (id: number, saldoPendiente: number) => ({ id, nombreCompleto: `Cliente ${id}`, zonaFacturacion: null, direccion: null, saldoPendiente, cobradoEnRuta: 0 });
const RUTA = { id: 7, nombre: 'Centro', observaciones: 'nota', cobrador: { id: 4 }, clientes: [cliente(1, 0.1), cliente(2, 0.2)] } as unknown as RutaDetalle;

describe('Edición de una ruta', () => {
  it('sin tocar nada no hay nada que enviar; quitar el cobrador y las notas viaja como null', () => {
    const sinClientes = { cambiados: false, ids: [1, 2] };
    expect(rutaCambios(RUTA, rutaValue(RUTA), sinClientes)).toEqual({});
    expect(rutaCambios(RUTA, { nombre: 'Centro ', cobradorId: null, observaciones: ' ' }, sinClientes)).toEqual({ cobradorId: null, observaciones: null });
  });

  it('quitar y volver a agregar no cuenta como cambio', () => {
    const seleccion = crearSeleccion();
    const clientes = RUTA.clientes.map(elegidoDeRuta);
    seleccion.cargar(clientes);
    expect(seleccion.deuda()).toBe(0.3);
    seleccion.quitar([1]);
    expect([seleccion.quitados(), seleccion.cambiada()]).toEqual([1, true]);
    seleccion.agregar(clientes);
    expect(seleccion.cambiada()).toBe(false);
  });
});
