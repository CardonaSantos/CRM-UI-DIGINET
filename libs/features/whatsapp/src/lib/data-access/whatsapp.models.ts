import type { AppTone } from '@nova/app';

export const CATEGORIAS_PLANTILLA = [
  'MARKETING',
  'UTILITY',
  'AUTHENTICATION',
] as const;
export type CategoriaPlantilla = (typeof CATEGORIAS_PLANTILLA)[number];

export const CATEGORIA_PLANTILLA: Record<CategoriaPlantilla, string> = {
  MARKETING: 'Marketing',
  UTILITY: 'Servicio',
  AUTHENTICATION: 'Autenticación',
};

export const ESTADOS_PLANTILLA = [
  'APPROVED',
  'PENDING',
  'REJECTED',
  'PAUSED',
  'DISABLED',
  'IN_APPEAL',
  'PENDING_DELETION',
] as const;
export type EstadoPlantilla = (typeof ESTADOS_PLANTILLA)[number];

export const ESTADO_PLANTILLA: Record<
  EstadoPlantilla,
  { label: string; tone: AppTone }
> = {
  APPROVED: { label: 'Aprobada', tone: 'success' },
  PENDING: { label: 'En revisión', tone: 'warning' },
  REJECTED: { label: 'Rechazada', tone: 'danger' },
  PAUSED: { label: 'Pausada', tone: 'warning' },
  DISABLED: { label: 'Desactivada', tone: 'neutral' },
  IN_APPEAL: { label: 'En apelación', tone: 'info' },
  PENDING_DELETION: { label: 'Por borrarse', tone: 'neutral' },
};

/** Meta puede mandar un estado que aún no conocemos: se muestra tal cual. */
export function estadoPlantilla(estado: string): {
  label: string;
  tone: AppTone;
} {
  return (
    ESTADO_PLANTILLA[estado as EstadoPlantilla] ?? {
      label: estado,
      tone: 'neutral',
    }
  );
}

export function categoriaPlantilla(categoria: string): string {
  return CATEGORIA_PLANTILLA[categoria as CategoriaPlantilla] ?? categoria;
}

export const IDIOMAS_PLANTILLA = [
  { value: 'es', label: 'Español' },
  { value: 'es_MX', label: 'Español (México)' },
  { value: 'es_ES', label: 'Español (España)' },
  { value: 'en_US', label: 'Inglés (EE. UU.)' },
];

export function idiomaPlantilla(idioma: string): string {
  return IDIOMAS_PLANTILLA.find((i) => i.value === idioma)?.label ?? idioma;
}

/** Límites de WhatsApp; el servidor no los revisa y Meta rechaza al pasarlos. */
export const LIMITES_PLANTILLA = {
  nombre: 512,
  encabezado: 60,
  cuerpo: 1024,
  pie: 60,
  boton: 25,
  botones: 3,
  imagenMb: 5,
} as const;

export interface BotonPlantilla {
  type: string;
  text: string;
  url?: string;
  phone_number?: string;
}

export interface ComponentePlantilla {
  type: string;
  format?: string;
  text?: string;
  example?: { body_text?: string[][]; header_handle?: string[] };
  buttons?: BotonPlantilla[];
}

export interface Plantilla {
  id: string;
  name: string;
  status: string;
  category: string;
  language: string;
  components: ComponentePlantilla[];
}

/** Paginado por cursor: no hay total. */
export interface PlantillasPagina {
  data: Plantilla[];
  meta: { siguiente: string | null };
}

export interface PlantillasQuery {
  name?: string;
  language?: string;
  category?: CategoriaPlantilla;
  status?: EstadoPlantilla;
  limit?: number;
  after?: string;
}

export interface NuevaPlantilla {
  name: string;
  language: string;
  category: CategoriaPlantilla;
  components: ComponentePlantilla[];
}

export interface PlantillaCreada {
  id: string;
  status: string;
  category: string | null;
}

export interface ImagenSubida {
  handle: string;
  fileName: string;
  mimeType: string;
  size: number;
}
