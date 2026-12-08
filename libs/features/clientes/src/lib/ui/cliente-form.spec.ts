import type { ClienteEdicion } from '../data-access/clientes.models';
import { CLIENTE_VACIO, clienteBody, clienteCambios, clienteValue } from './cliente-form';
import { coordenadasTexto, leerCoordenadas } from '@nova/shared/util';

const EDICION: ClienteEdicion = {
  id: 7,
  nombre: 'Ana',
  apellidos: 'Pérez',
  telefono: '5555-1234',
  direccion: 'Zona 3',
  dpi: null,
  enviarRecordatorio: true,
  observaciones: null,
  contactoReferenciaNombre: 'Rosa',
  contactoReferenciaTelefono: '4444-0000',
  contactos: [],
  estado: 'ACTIVO',
  estadoCobranza: 'AL_DIA',
  coordenadas: ['14.634915', '-90.506882'],
  ip: '10.0.0.7',
  gateway: '10.0.0.1',
  mascara: '255.255.255.0',
  contrasenaWifi: 'clave',
  ssidRouter: 'Casa Ana',
  fechaInstalacion: '2026-03-10T18:00:00.000Z',
  departamento: { id: 1, nombre: 'Guatemala' },
  municipio: { id: 2, nombre: 'Mixco' },
  sector: { id: 3, nombre: 'Lomas' },
  zonaFacturacion: { id: 4, nombre: 'Zona A' },
  servicioWifi: { id: 6, nombre: '10 Mbps', velocidad: '10' },
  servicios: [{ id: 8, nombre: 'IP fija' }],
  mikrotik: null,
};

describe('coordenadas', () => {
  it.each([
    ['14.634915, -90.506882', ['14.634915', '-90.506882']],
    ['14.634915,-90.506882', ['14.634915', '-90.506882']],
    ['  14.63 -90.50 ', ['14.63', '-90.50']],
    ['(14.63°, -90.50°)', ['14.63', '-90.50']],
    ['14.63; -90.50', ['14.63', '-90.50']],
  ])('lee «%s» como la copia Google Maps', (texto, esperado) => {
    expect(leerCoordenadas(texto)).toEqual(esperado);
  });

  it.each(['', '14.63', 'a, b', '14.63, -90.50, 5', '91, 0', '0, 181', '14,63, -90,50'])('no entiende «%s»', (texto) => {
    expect(leerCoordenadas(texto)).toBeNull();
  });

  it('muestra las del servidor como un solo texto', () => {
    expect(coordenadasTexto(['14.6', '-90.5'])).toBe('14.6, -90.5');
    expect(coordenadasTexto([])).toBe('');
  });
});

describe('formulario de cliente', () => {
  it('el alta omite lo vacío y lleva los contactos', () => {
    const body = clienteBody(
      {
        ...CLIENTE_VACIO,
        nombre: ' Ana ',
        telefono: ' 5555-1234 ',
        departamentoId: 1,
        municipioId: 2,
        zonaFacturacionId: 4,
        servicioWifiId: 6,
        coordenadas: '14.6, -90.5',
      },
      [{ nombre: 'Rosa', telefono: '4444-0000', relacion: 'FAMILIAR', whatsapp: true, nota: null }],
    );
    expect(body).toEqual({
      nombre: 'Ana',
      estado: 'ACTIVO',
      ip: '',
      telefono: '5555-1234',
      contactos: [{ nombre: 'Rosa', telefono: '4444-0000', relacion: 'FAMILIAR', whatsapp: true }],
      zonaFacturacionId: 4,
      servicioWifiId: 6,
      departamentoId: 1,
      municipioId: 2,
      servicesIds: [],
      coordenadas: ['14.6', '-90.5'],
    });
  });

  it('un contacto anotado en la página no lleva su id local al servidor', () => {
    const anotado = { id: 3, nombre: 'Rosa', telefono: '4444-0000', relacion: 'FAMILIAR' as const, whatsapp: true, nota: 'Es su esposa' };
    const { contactos } = clienteBody({ ...CLIENTE_VACIO, nombre: 'Ana', departamentoId: 1, municipioId: 2, zonaFacturacionId: 4, servicioWifiId: 6 }, [anotado]);
    expect(contactos).toEqual([{ nombre: 'Rosa', telefono: '4444-0000', relacion: 'FAMILIAR', whatsapp: true, nota: 'Es su esposa' }]);
  });

  it('la edición llena el formulario con lo que trae el cliente', () => {
    const v = clienteValue(EDICION);
    expect(v).toMatchObject({ nombre: 'Ana', dpi: '', coordenadas: '14.634915, -90.506882', servicesIds: [8], sectorId: 3 });
    expect(v.fechaInstalacion?.getDate()).toBe(10);
  });

  it('sin tocar nada solo envía el nombre', () => {
    expect(clienteCambios(EDICION, clienteValue(EDICION))).toEqual({ nombre: 'Ana' });
  });

  it('envía solo lo que cambió; un texto vaciado se envía vacío y quitar el sector envía null', () => {
    const v = { ...clienteValue(EDICION), telefono: '', observaciones: 'Llamar tarde', sectorId: null, servicesIds: [8, 9] };
    expect(clienteCambios(EDICION, v)).toEqual({
      nombre: 'Ana',
      telefono: '',
      observaciones: 'Llamar tarde',
      sectorId: null,
      servicesIds: [8, 9],
    });
  });

  it('cambia la ubicación solo si se pegaron otras coordenadas, y nunca envía la IP', () => {
    const v = { ...clienteValue(EDICION), ip: '10.9.9.9', coordenadas: '15.0, -91.0' };
    const cambios = clienteCambios(EDICION, v);
    expect(cambios.coordenadas).toEqual(['15.0', '-91.0']);
    expect(cambios).not.toHaveProperty('ip');
  });

  it('el estado solo viaja si cambió', () => {
    expect(clienteCambios(EDICION, { ...clienteValue(EDICION), estado: 'SUSPENDIDO' }).estado).toBe('SUSPENDIDO');
    expect(clienteCambios(EDICION, clienteValue(EDICION))).not.toHaveProperty('estado');
  });
});
