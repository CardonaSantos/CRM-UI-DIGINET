import type { AppTone } from '@nova/app';
import type { EstadoTicket, PrioridadTicket, Referencia } from '@nova/shared/models';

export type ResultadoConformidad = 'PENDIENTE' | 'CONFORME' | 'REQUIERE_RETRABAJO';

export const RESULTADO_CONFORMIDAD: Record<ResultadoConformidad, { label: string; tone: AppTone }> = {
  PENDIENTE: { label: 'Pendiente', tone: 'warning' },
  CONFORME: { label: 'Conforme', tone: 'success' },
  REQUIERE_RETRABAJO: { label: 'Requiere retrabajo', tone: 'danger' },
};

export interface FirmaConformidad {
  id: number;
  tipo: 'CLIENTE' | 'TECNICO';
  nombreFirmante: string;
  firmadoEn: string;
  media: { id: number; cdnUrl: string | null };
}

/** Un ciclo de conformidad: se pide, y se responde una sola vez. */
export interface Conformidad {
  id: number;
  tecnicoAsignadoId: number | null;
  resultado: ResultadoConformidad;
  creadoEn: string;
  respondidoEn: string | null;
  tecnicoAsignado: Referencia | null;
  creadoPor: Referencia | null;
  firmas: FirmaConformidad[];
}

/** `GET /ticket-soporte-conformidad/tickets/:ticketId/historial`: de la más antigua a la más reciente. */
export interface HistorialConformidad {
  conformidades: Conformidad[];
}

export interface FirmaBoleta {
  id: number;
  nombreFirmante: string | null;
  telefonoFirmante: string | null;
  firmadoEn: string;
  url: string | null;
}

/** `GET /ticket-soporte/:ticketId/boleta`. */
export interface BoletaTicket {
  ticketId: number;
  titulo: string | null;
  descripcion: string | null;
  estado: EstadoTicket;
  prioridad: PrioridadTicket;
  abiertoEn: string;
  cerradoEn: string | null;
  cliente: { id: number; nombre: string; telefono: string | null; direccion: string | null } | null;
  tecnico: Referencia | null;
  empresa: { id: number; nombre: string; direccion: string | null; correo: string | null; telefono: string | null; pbx: string | null } | null;
  /** El ciclo de conformidad más reciente. */
  conformidad: { id: number; resultado: ResultadoConformidad; creadoEn: string; respondidoEn: string | null } | null;
  firmaCliente: FirmaBoleta | null;
  firmaTecnico: FirmaBoleta | null;
  generadaEn: string;
}
