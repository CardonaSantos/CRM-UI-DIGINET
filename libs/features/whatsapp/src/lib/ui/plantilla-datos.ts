import {
  type BotonPlantilla,
  type ComponentePlantilla,
  LIMITES_PLANTILLA,
  type NuevaPlantilla,
} from '../data-access/whatsapp.models';

export type TipoEncabezado = 'NINGUNO' | 'TEXT' | 'IMAGE';
export type TipoBoton = 'QUICK_REPLY' | 'URL' | 'PHONE_NUMBER';

export interface BotonValue {
  type: TipoBoton;
  text: string;
  /** Dirección o teléfono, según el tipo. */
  valor: string;
}

export interface PlantillaValue {
  name: string;
  language: string;
  /** La autenticación tiene formato propio de Meta: no se crea desde aquí. */
  category: 'MARKETING' | 'UTILITY';
  encabezado: TipoEncabezado;
  encabezadoTexto: string;
  /** Identificador que Meta devolvió al subir la imagen. */
  imagen: string;
  cuerpo: string;
  /** Un ejemplo por variable: el primero es el de {{1}}. */
  ejemplos: string[];
  pie: string;
  botones: BotonValue[];
}

export const PLANTILLA_VACIA: PlantillaValue = {
  name: '',
  language: 'es',
  category: 'UTILITY',
  encabezado: 'NINGUNO',
  encabezadoTexto: '',
  imagen: '',
  cuerpo: '',
  ejemplos: [],
  pie: '',
  botones: [],
};

export const BOTON_VACIO: BotonValue = {
  type: 'QUICK_REPLY',
  text: '',
  valor: '',
};

/** WhatsApp solo admite minúsculas, números y guion bajo. */
export function nombreMeta(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, LIMITES_PLANTILLA.nombre);
}

const LLAVES = /\{\{([^{}]*)\}\}/g;

/** Números de las variables del texto, sin repetir y en orden. */
export function variables(texto: string): number[] {
  const numeros = [...texto.matchAll(LLAVES)]
    .map((m) => Number(m[1]))
    .filter((n) => Number.isInteger(n) && n > 0);
  return [...new Set(numeros)].sort((a, b) => a - b);
}

export function problemaVariables(texto: string): string | null {
  if ([...texto.matchAll(LLAVES)].some((m) => !/^[1-9]\d*$/.test(m[1]))) {
    return 'Las variables van numeradas: {{1}}, {{2}}…';
  }
  if (variables(texto).some((n, i) => n !== i + 1)) {
    return 'Numera las variables seguidas, empezando en {{1}}.';
  }
  return null;
}

export function siguienteVariable(texto: string): string {
  return `{{${(variables(texto).at(-1) ?? 0) + 1}}}`;
}

/** El texto con cada variable cambiada por su ejemplo; sin ejemplo, se deja. */
export function conEjemplos(
  texto: string,
  ejemplos: readonly string[],
): string {
  return texto.replace(
    LLAVES,
    (entero, n) => ejemplos[Number(n) - 1]?.trim() || entero,
  );
}

function boton(b: BotonValue): BotonPlantilla {
  const base = { type: b.type, text: b.text.trim() };
  if (b.type === 'URL') return { ...base, url: b.valor.trim() };
  if (b.type === 'PHONE_NUMBER') {
    return { ...base, phone_number: b.valor.replace(/[^\d+]/g, '') };
  }
  return base;
}

export function componentes(v: PlantillaValue): ComponentePlantilla[] {
  const lista: ComponentePlantilla[] = [];
  if (v.encabezado === 'TEXT') {
    lista.push({
      type: 'HEADER',
      format: 'TEXT',
      text: v.encabezadoTexto.trim(),
    });
  }
  if (v.encabezado === 'IMAGE') {
    lista.push({
      type: 'HEADER',
      format: 'IMAGE',
      example: { header_handle: [v.imagen] },
    });
  }
  const cuerpo = v.cuerpo.trim();
  const total = variables(cuerpo).length;
  lista.push({
    type: 'BODY',
    text: cuerpo,
    ...(total > 0 && {
      example: {
        body_text: [v.ejemplos.slice(0, total).map((e) => e.trim())],
      },
    }),
  });
  if (v.pie.trim()) lista.push({ type: 'FOOTER', text: v.pie.trim() });
  if (v.botones.length) {
    lista.push({ type: 'BUTTONS', buttons: v.botones.map(boton) });
  }
  return lista;
}

export function nuevaPlantilla(v: PlantillaValue): NuevaPlantilla {
  return {
    name: nombreMeta(v.name),
    language: v.language,
    category: v.category,
    components: componentes(v),
  };
}
