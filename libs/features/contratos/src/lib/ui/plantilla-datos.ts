import type { Plantilla, PlantillaBody } from '../data-access/contratos.models';

export interface Variable {
  clave: string;
  nombre: string;
  /** Para la vista previa de la edición. */
  ejemplo: string;
}

export interface GrupoVariables {
  titulo: string;
  variables: readonly Variable[];
}

const v = (clave: string, nombre: string, ejemplo: string): Variable => ({
  clave,
  nombre,
  ejemplo,
});

/**
 * Copia de las variables que rellena el servidor (`documento-contrato.policy.ts`): no hay ruta que
 * las liste. Si allá se agrega una, va aquí.
 */
export const GRUPOS_VARIABLES: readonly GrupoVariables[] = [
  {
    titulo: 'Cliente',
    variables: [
      v('nombre_cliente', 'Nombre', 'Ana Pérez'),
      v('dpi_cliente', 'DPI', '0000 00000 0000'),
      v('telefono_cliente', 'Teléfono', '5555-0000'),
      v('direccion_cliente', 'Dirección', 'Zona 1, casa 2'),
      v('referencia_nombre', 'Contacto de referencia', 'Luis Pérez'),
      v('referencia_telefono', 'Teléfono de referencia', '5555-1111'),
    ],
  },
  {
    titulo: 'Plan y pago',
    variables: [
      v('plan', 'Plan con precio', 'Hogar 20, precio: Q200.00'),
      v('plan_nombre', 'Nombre del plan', 'Hogar 20'),
      v('plan_velocidad', 'Velocidad', '20 Mbps'),
      v('plan_precio', 'Precio (solo el número)', '200'),
      v('dia_pago_mensual', 'Día de pago', '5'),
    ],
  },
  {
    titulo: 'Instalación',
    variables: [
      v('instalacion_id', 'Número', '120'),
      v('direccion_servicio', 'Dirección del servicio', 'Zona 1, casa 2'),
      v('referencia_ubicacion', 'Referencia de la ubicación', 'Portón negro'),
      v('fecha_instalacion_programada', 'Fecha programada', '10/12/2026'),
      v('fecha_activacion', 'Fecha de activación', '11/12/2026'),
      v('observaciones', 'Observaciones', 'Sin observaciones'),
    ],
  },
  {
    titulo: 'Costos y fecha',
    variables: [
      v('costo_instalacion', 'Costo de instalación', 'Q150.00'),
      v('costo_materiales', 'Materiales', 'Q80.00'),
      v('costo_mano_obra', 'Mano de obra', 'Q50.00'),
      v('costo_otros', 'Otros costos', 'Q0.00'),
      v('costo_total', 'Costo total', 'Q280.00'),
      v('fecha_actual', 'Fecha de hoy', '05/12/2026'),
    ],
  },
];

const EJEMPLOS = new Map(
  GRUPOS_VARIABLES.flatMap((g) => g.variables).map((x) => [x.clave, x.ejemplo]),
);

const ENTRE_CORCHETES = /\[([^\]]+)\]/g;

/**
 * Lo que saldría impreso tal cual: `[otra]` que el servidor no conoce y `{cualquiera}`, porque solo
 * reemplaza entre corchetes.
 */
export function sinRellenar(texto: string): string[] {
  const corchetes = [...texto.matchAll(ENTRE_CORCHETES)]
    .filter((m) => !EJEMPLOS.has(m[1].trim()))
    .map((m) => m[0]);
  const llaves = texto.match(/\{\s*[a-z][a-z_]*\s*\}/gi) ?? [];
  return [...new Set([...corchetes, ...llaves])];
}

export function avisoSinRellenar(texto: string): string | null {
  const lista = sinRellenar(texto);
  if (!lista.length) return null;
  const resto = lista.length > 5 ? ` y ${lista.length - 5} más` : '';
  return `Saldrá impreso tal cual: ${lista.slice(0, 5).join(', ')}${resto}. Las variables van entre corchetes y como aparecen en la lista.`;
}

export function conEjemplos(texto: string): string {
  return texto.replace(
    ENTRE_CORCHETES,
    (original, clave: string) => EJEMPLOS.get(clave.trim()) ?? original,
  );
}

export interface Bloque {
  tipo: 'titulo' | 'subtitulo' | 'parrafo';
  texto: string;
}

/** El texto es plano: cada línea es un párrafo y las numeradas, títulos (como las leía el sistema anterior). */
export function bloques(texto: string): Bloque[] {
  return texto
    .split(/\r?\n/)
    .map((linea) => linea.trim())
    .filter(Boolean)
    .map((linea) => {
      if (/^\d+\.\s+[A-ZÁÉÍÓÚÜÑ]/.test(linea))
        return { tipo: 'titulo', texto: linea };
      if (/^\d+\.\d+\.?\s+\S/.test(linea))
        return { tipo: 'subtitulo', texto: linea };
      return { tipo: 'parrafo', texto: linea };
    });
}

export type PlantillaValue = PlantillaBody;

export function plantillaValue(p: Plantilla | null): PlantillaValue {
  return { nombre: p?.nombre ?? '', body: p?.body ?? '' };
}

export function copiaDe(p: Plantilla, maximo: number): PlantillaValue {
  const sufijo = ' (copia)';
  return {
    nombre: p.nombre.slice(0, maximo - sufijo.length) + sufijo,
    body: p.body,
  };
}

export function plantillaBody(value: PlantillaValue): PlantillaBody {
  return { nombre: value.nombre.trim(), body: value.body };
}

/** Solo lo cambiado. El texto va tal cual: sus saltos de línea son parte del documento. */
export function plantillaCambios(
  original: Plantilla,
  value: PlantillaValue,
): Partial<PlantillaBody> {
  const nuevo = plantillaBody(value);
  return {
    ...(nuevo.nombre !== original.nombre && { nombre: nuevo.nombre }),
    ...(nuevo.body !== original.body && { body: nuevo.body }),
  };
}
