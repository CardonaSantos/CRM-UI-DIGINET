import type { PlanOperacion, TecnicoNuevo } from '@nova/core/operaciones';
import type { MotivoDesinstalacion, TipoDesinstalacion } from './desinstalaciones.models';

/** Un acceso del cliente que todavía no está de baja. */
export interface AccesoRetirable {
  id: number;
  servicioInternetId: number | null;
  tecnologia: string;
  metodoAutenticacion: string;
  estado: string;
  servicioInternet: PlanOperacion | null;
  cuentaPppoe: { id: number; usuario: string; estado: string } | null;
}

export interface ContextoDesinstalacion {
  accesos: AccesoRetirable[];
}

export interface NuevaDesinstalacion {
  clienteId: number;
  accesoInternetId: number;
  tipo: TipoDesinstalacion;
  motivo: MotivoDesinstalacion;
  /** Instante ISO. */
  fechaProgramada: string;
  requiereRetiroEquipo: boolean;
  observaciones?: string;
  tecnicos?: TecnicoNuevo[];
}

export interface DesinstalacionCreada {
  desinstalacion: { id: number };
}

/** PATCH: lo ausente se conserva y `null` lo quita. */
export interface CambiosDatos {
  tipo?: TipoDesinstalacion;
  motivo?: MotivoDesinstalacion;
  requiereRetiroEquipo?: boolean;
  observaciones?: string | null;
}

export interface CambiosCostos {
  costoDesinstalacion?: number;
  costoTransporte?: number;
  costoManoObra?: number;
  costoOtros?: number;
}

export interface TecnicoPorAsignar extends TecnicoNuevo {
  tiempoMinutos?: number | null;
  observaciones?: string | null;
}

/** Cada parte tiene su ruta; `quitar` son ids de la asignación, no del usuario. */
export interface CambiosDesinstalacion {
  datos?: CambiosDatos;
  costos?: CambiosCostos;
  quitar: number[];
  asignar: TecnicoPorAsignar[];
}
