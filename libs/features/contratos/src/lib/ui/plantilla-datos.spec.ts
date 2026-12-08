import type {
  DocumentoContrato,
  Plantilla,
} from '../data-access/contratos.models';
import { costosContrato } from './contrato-datos';
import {
  bloques,
  conEjemplos,
  copiaDe,
  plantillaCambios,
  sinRellenar,
} from './plantilla-datos';

const PLANTILLA: Plantilla = {
  id: 1,
  nombre: 'Hogar',
  body: 'Texto\n',
  creadoEn: '',
  actualizadaEn: '',
};

describe('plantilla de contrato', () => {
  it('señala lo que saldría impreso tal cual', () => {
    const texto = '[nombre_cliente] [ plan ] [otra] {nombre_cliente} [otra]';

    expect(sinRellenar(texto)).toEqual(['[otra]', '{nombre_cliente}']);
    expect(conEjemplos('[plan_nombre] [otra]')).toBe('Hogar 20 [otra]');
  });

  it('suma solo los costos cobrados y la primera mensualidad', () => {
    const documento = {
      instalacion: {
        costoInstalacion: 150,
        costoMateriales: 0,
        costoManoObra: 50,
        costoOtros: 0,
      },
      servicio: { precio: 200 },
    } as DocumentoContrato;

    const costos = costosContrato(documento);

    expect(costos.lineas.map((l) => l.nombre)).toEqual([
      'Instalación',
      'Mano de obra',
    ]);
    expect([costos.total, costos.inicial]).toEqual([200, 400]);
  });

  it('reconoce los títulos numerados', () => {
    const texto = '1. OBJETO:\r\n\n1.1. Plazo\n5 de cada mes';

    expect(bloques(texto).map((b) => b.tipo)).toEqual([
      'titulo',
      'subtitulo',
      'parrafo',
    ]);
  });

  it('envía solo lo cambiado, sin recortar el texto, y acorta el nombre de la copia', () => {
    expect(
      plantillaCambios(PLANTILLA, { nombre: ' Hogar ', body: 'Texto\n' }),
    ).toEqual({});
    expect(
      plantillaCambios(PLANTILLA, { nombre: 'Hogar', body: 'Otro\n' }),
    ).toEqual({ body: 'Otro\n' });
    expect(
      copiaDe({ ...PLANTILLA, nombre: 'x'.repeat(150) }, 150).nombre,
    ).toHaveLength(150);
  });
});
