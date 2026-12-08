import type { InstalacionDetalle } from '../data-access/instalaciones.models';
import { INSTALACION_VACIA, instalacionCambios, instalacionNueva, instalacionValue } from './instalacion-form';

const DETALLE = {
  id: 4,
  tipo: 'NUEVA',
  cliente: { id: 7 },
  servicioInternet: { id: 2 },
  participantes: { asesor: null },
  ubicacion: { direccion: 'Casa 12', referencia: null, latitud: 15.5, longitud: -91.5 },
  descripcion: null,
  motivo: null,
  observaciones: null,
  costos: { costoInstalacion: 300, costoMateriales: 0, costoManoObra: 0, costoOtros: 0, montoCobradoCliente: 0, notas: null },
  tecnicos: [
    { tecnicoId: 8, esResponsable: true, rol: 'RESPONSABLE', tiempoMinutos: 60, observaciones: null },
    { tecnicoId: 9, esResponsable: false, rol: 'SUPERVISOR', tiempoMinutos: null, observaciones: 'Revisa' },
  ],
} as unknown as InstalacionDetalle;

describe('formulario de instalación', () => {
  it('el alta no envía lo vacío y solo manda router si prepara cuenta', () => {
    expect(instalacionNueva({ ...INSTALACION_VACIA, clienteId: 7, tecnologia: 'INALAMBRICO', routerId: 3, coordenadas: '15.5 -91.5' })).toEqual({
      clienteId: 7,
      acceso: { modo: 'NUEVO', tecnologia: 'INALAMBRICO', metodoAutenticacion: 'PPPOE', mikrotikRouterId: undefined },
      tipo: 'NUEVA',
      coordenadas: '15.5, -91.5',
    });
  });

  it('la edición envía solo lo cambiado y conserva el rol de quien sigue', () => {
    const base = instalacionValue(DETALLE);
    expect(instalacionCambios(DETALLE, base)).toBeNull();
    expect(instalacionCambios(DETALLE, { ...base, coordenadas: '', costoInstalacion: null, responsableId: 9, apoyoIds: [] })).toEqual({
      latitud: null,
      longitud: null,
      costos: { costoInstalacion: 0 },
      tecnicos: [{ tecnicoId: 9, rol: 'RESPONSABLE', esResponsable: true, tiempoMinutos: null, observaciones: 'Revisa' }],
    });
  });
});
