import type { ListQuery } from '@nova/shared/models';

export const PLANTILLA_ORDEN = ['nombre', 'creadoEn', 'actualizadoEn'] as const;
export type PlantillaOrden = (typeof PLANTILLA_ORDEN)[number];

export type PlantillasQuery = ListQuery<PlantillaOrden>;

export interface PlantillaResumen {
  id: number;
  nombre: string;
  creadoEn: string;
  /** Así la nombra la respuesta; para ordenar, el servidor pide `actualizadoEn`. */
  actualizadaEn: string;
}

export interface Plantilla extends PlantillaResumen {
  body: string;
}

export interface PlantillaBody {
  nombre: string;
  body: string;
}

/** `GET /contrato-cliente/documento`: solo lo que se imprime (las notas de costos no salen). */
export interface DocumentoContrato {
  empresa: {
    nombre: string;
    direccion: string | null;
    telefono: string | null;
    correo: string | null;
    pbx: string | null;
    sitioWeb: string | null;
  };
  instalacion: {
    id: number;
    fechaProgramada: string | null;
    referenciaUbicacion: string | null;
    costoInstalacion: number;
    costoMateriales: number;
    costoManoObra: number;
    costoOtros: number;
    observaciones: string | null;
  };
  cliente: {
    nombreCompleto: string;
    dpi: string | null;
    telefono: string | null;
    direccionServicio: string | null;
  };
  servicio: { nombre: string; velocidad: string | null; precio: number } | null;
  facturacion: { diaPagoMensual: number };
  plantilla: { id: number; nombre: string };
  /** `contenido` llega con las variables ya rellenadas. */
  documento: { numero: number; fechaEmision: string; contenido: string };
}

export const NOMBRE_MAXIMO = 150;
export const TEXTO_MAXIMO = 100_000;
