import {
  LIMITES_PLANTILLA,
  type PlantillaLegal,
  type PlantillaLegalCambios,
  type PlantillaLegalNueva,
  type TipoPlantillaLegal,
  type VariableDocumento,
} from '../data-access/creditos.models';

export interface PlantillaValor {
  tipo: TipoPlantillaLegal;
  nombre: string;
  version: string;
  contenido: string;
}

export const PLANTILLA_VACIA: PlantillaValor = { tipo: 'CONTRATO', nombre: '', version: '1.0', contenido: '' };

export const plantillaValor = (p: PlantillaLegal | null): PlantillaValor =>
  p ? { tipo: p.tipo, nombre: p.nombre, version: p.version, contenido: p.contenido } : { ...PLANTILLA_VACIA };

const PATRON = /{{\s*([\s\S]*?)\s*}}/g;

/** Las `{{variables}}` que usa un texto, sin repetir. */
export function variablesDe(texto: string): string[] {
  return [...new Set([...texto.matchAll(PATRON)].map((m) => m[1].replace(/<[^>]*>?/gm, '').trim()))];
}

/** Variables mal escritas: el servidor no las acepta al guardar. Sin catálogo todavía no se puede decir. */
export function variablesDesconocidas(texto: string, catalogo: readonly VariableDocumento[] | undefined): string[] {
  if (!catalogo?.length) return [];
  const claves = new Set(catalogo.map((v) => v.clave));
  return variablesDe(texto).filter((c) => !claves.has(c));
}

const GRUPOS: Record<string, string> = {
  cliente: 'Cliente',
  credito: 'Crédito',
  cuotas: 'Cuotas',
  mora: 'Mora',
  pagos: 'Pagos',
  empresa: 'Empresa',
  flags: 'Indicadores (Sí o No)',
};

/** El catálogo del servidor agrupado por su prefijo, en el orden en que llega. */
export function agruparVariables(variables: readonly VariableDocumento[]): { titulo: string; variables: VariableDocumento[] }[] {
  const grupos = new Map<string, VariableDocumento[]>();
  for (const v of variables) {
    const prefijo = v.clave.split('.')[0];
    grupos.set(prefijo, [...(grupos.get(prefijo) ?? []), v]);
  }
  return [...grupos].map(([prefijo, lista]) => ({ titulo: GRUPOS[prefijo] ?? prefijo, variables: lista }));
}

export interface Bloque {
  tipo: 'titulo' | 'subtitulo' | 'parrafo';
  texto: string;
}

/** El texto es plano: cada línea es un párrafo y las numeradas, títulos. */
export function bloques(texto: string): Bloque[] {
  return texto
    .split(/\r?\n/)
    .map((linea) => linea.trim())
    .filter(Boolean)
    .map((linea) => {
      if (/^\d+\.\s+[A-ZÁÉÍÓÚÜÑ]/.test(linea)) return { tipo: 'titulo' as const, texto: linea };
      if (/^\d+\.\d+\.?\s+\S/.test(linea)) return { tipo: 'subtitulo' as const, texto: linea };
      return { tipo: 'parrafo' as const, texto: linea };
    });
}

export const plantillaNueva = (v: PlantillaValor): PlantillaLegalNueva => ({
  tipo: v.tipo,
  nombre: v.nombre.trim(),
  version: v.version.trim(),
  contenido: v.contenido,
});

/** Solo lo que cambió; el tipo no se edita. */
export function plantillaCambios(original: PlantillaLegal, v: PlantillaValor): PlantillaLegalCambios {
  const cambios: PlantillaLegalCambios = {};
  if (v.nombre.trim() !== original.nombre) cambios.nombre = v.nombre.trim();
  if (v.version.trim() !== original.version) cambios.version = v.version.trim();
  if (v.contenido !== original.contenido) cambios.contenido = v.contenido;
  return cambios;
}

export const MAXIMOS = LIMITES_PLANTILLA;
