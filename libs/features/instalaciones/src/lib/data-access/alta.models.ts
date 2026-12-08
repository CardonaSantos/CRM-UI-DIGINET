import type { TecnicoNuevo } from '@nova/core/operaciones';
import type { InstalacionDetalle, TipoInstalacion } from './instalaciones.models';

export const TECNOLOGIAS = ['FIBRA_GPON', 'INALAMBRICO', 'ETHERNET', 'OTRO'] as const;
export type Tecnologia = (typeof TECNOLOGIAS)[number];

export const TECNOLOGIA: Record<Tecnologia, string> = {
  FIBRA_GPON: 'Fibra (GPON)',
  INALAMBRICO: 'Inalámbrico',
  ETHERNET: 'Cable (Ethernet)',
  OTRO: 'Otra',
};

export const METODOS = ['PPPOE', 'DHCP', 'IP_ESTATICA', 'NINGUNO'] as const;
export type MetodoAutenticacion = (typeof METODOS)[number];

export const METODO: Record<MetodoAutenticacion, string> = {
  PPPOE: 'PPPoE',
  DHCP: 'DHCP',
  IP_ESTATICA: 'IP fija',
  NINGUNO: 'Sin autenticación',
};

export type AccesoNuevaInstalacion =
  | { modo: 'NUEVO'; tecnologia: Tecnologia; metodoAutenticacion: MetodoAutenticacion; mikrotikRouterId?: number }
  | { modo: 'EXISTENTE'; accesoInternetId: number };

export interface CostosNuevos {
  costoInstalacion?: number;
  costoMateriales?: number;
  costoManoObra?: number;
  costoOtros?: number;
  montoCobradoCliente?: number;
  notas?: string;
}

export interface NuevaInstalacion {
  clienteId: number;
  acceso: AccesoNuevaInstalacion;
  tipo: TipoInstalacion;
  servicioInternetId?: number;
  asesorId?: number;
  descripcion?: string;
  /** Instante ISO. */
  fechaProgramada?: string;
  direccionInstalacion?: string;
  /** `"latitud, longitud"`. */
  coordenadas?: string;
  costos?: CostosNuevos;
  tecnicos?: TecnicoNuevo[];
}

export interface TecnicoEditado extends TecnicoNuevo {
  tiempoMinutos?: number | null;
  observaciones?: string | null;
}

export interface CostosEditados {
  costoInstalacion?: number;
  costoMateriales?: number;
  costoManoObra?: number;
  costoOtros?: number;
  montoCobradoCliente?: number;
  notasCostos?: string | null;
}

/** PATCH: lo ausente se conserva y `null` lo quita. `tecnicos` reemplaza la lista entera. */
export interface CambiosInstalacion {
  tipo?: TipoInstalacion;
  asesorId?: number | null;
  descripcion?: string | null;
  direccionInstalacion?: string | null;
  latitud?: number | null;
  longitud?: number | null;
  costos?: CostosEditados;
  tecnicos?: TecnicoEditado[];
}

export interface Prealta {
  aplica: boolean;
  estado: 'NO_APLICA' | 'CREADA' | 'YA_EXISTIA' | 'FALLIDA';
  usuario: string | null;
  mensaje: string | null;
}

export interface InstalacionCreada {
  instalacion: { id: number };
  detalle: InstalacionDetalle;
  prealtaPppoe: Prealta;
}
