import type { PlanOperacion } from '@nova/core/operaciones';
import type { Paginated } from '@nova/shared/models';
import type { EstadoAutorizacion, EstadoDesinstalacion, MotivoDesinstalacion, TipoDesinstalacion } from './desinstalaciones.models';

/** Un renglón de la bandeja: la solicitud con lo necesario para decidir. */
export interface SolicitudBaja {
  autorizacion: {
    id: number;
    desinstalacionId: number;
    estado: EstadoAutorizacion;
    motivoSolicitud: string | null;
    fechaSolicitud: string | null;
  };
  solicitadoPor: { id: number; nombre: string } | null;
  desinstalacion: {
    id: number;
    tipo: TipoDesinstalacion;
    motivo: MotivoDesinstalacion | null;
    estado: EstadoDesinstalacion;
    fechaProgramada: string | null;
    cliente: { id: number; nombre: string; apellidos: string | null; telefono: string | null };
    servicioInternet: PlanOperacion | null;
  };
}

export type SolicitudesPagina = Paginated<SolicitudBaja>;

export interface Aprobacion {
  contrasenaActual: string;
  comentarioAutorizador?: string;
}

/** Lo que hace falta para avisar antes de aprobar. */
export interface BajaPorAprobar {
  autorizacionId: number;
  cliente: string;
  /** `null` si la pantalla no lo sabe. */
  requiereRetiroEquipo: boolean | null;
}
