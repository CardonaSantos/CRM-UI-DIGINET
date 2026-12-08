import { agruparVariables, bloques, plantillaCambios, variablesDesconocidas } from './plantilla-legal-datos';
import type { PlantillaLegal } from '../data-access/creditos.models';

const catalogo = [
  { clave: 'cliente.nombreCompleto', descripcion: 'Nombre' },
  { clave: 'credito.montoTotal', descripcion: 'Total' },
];

describe('plantillas legales', () => {
  it('detecta variables que el servidor no acepta, incluso con espacios o etiquetas', () => {
    expect(variablesDesconocidas('Yo {{ cliente.nombreCompleto }} debo {{credito.monto}} y {{<b>otra.cosa</b>}}', catalogo)).toEqual(['credito.monto', 'otra.cosa']);
    expect(variablesDesconocidas('{{x.y}}', undefined)).toEqual([]);
  });

  it('agrupa el catálogo por prefijo y arma títulos de las líneas numeradas', () => {
    expect(agruparVariables(catalogo).map((g) => g.titulo)).toEqual(['Cliente', 'Crédito']);
    expect(bloques('1. Partes\n\n1.1. Detalle\nTexto').map((b) => b.tipo)).toEqual(['titulo', 'subtitulo', 'parrafo']);
  });

  it('al editar solo viaja lo que cambió y no el tipo', () => {
    const original = { id: 1, tipo: 'CONTRATO', nombre: 'A', version: '1.0', contenido: 'x', activa: true, creadoEn: '', actualizadoEn: '' } as PlantillaLegal;
    expect(plantillaCambios(original, { tipo: 'PAGARE', nombre: 'A ', version: '1.1', contenido: 'x' })).toEqual({ version: '1.1' });
  });
});
