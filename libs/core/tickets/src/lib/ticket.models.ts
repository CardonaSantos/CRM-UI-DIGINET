import type { EstadoTicket, ListQuery, PrioridadTicket, Referencia } from '@nova/shared/models';

export const BANDEJAS = ['ACTIVOS', 'ABIERTOS', 'EN_PROCESO', 'EN_REVISION', 'RESUELTOS', 'CANCELADOS', 'TODOS'] as const;
export type BandejaTicket = (typeof BANDEJAS)[number];
export const ORDENES_TICKET = ['apertura', 'resolucion', 'prioridad', 'actividad'] as const;
export type OrdenTicket = (typeof ORDENES_TICKET)[number];
export const PRIORIDADES_TICKET: readonly PrioridadTicket[] = ['BAJA', 'MEDIA', 'ALTA', 'URGENTE'];
export const FECHAS_TICKET = ['APERTURA', 'RESOLUCION'] as const;
export type FechaTicket = (typeof FECHAS_TICKET)[number];

/** Principal o apoyo, con su foto de perfil. */
export type TecnicoTicket = Referencia & { avatarUrl: string | null };

/** Fila de `GET /ticket-soporte`. */
export interface Ticket {
  id: number;
  titulo: string | null;
  descripcion: string | null;
  estado: EstadoTicket;
  prioridad: PrioridadTicket;
  fijado: boolean;
  cliente: {
    id: number;
    nombre: string;
    telefono: string | null;
    direccion: string | null;
    sector: Referencia | null;
    ubicacion: { latitud: number; longitud: number } | null;
  } | null;
  tecnico: TecnicoTicket | null;
  apoyos: TecnicoTicket[];
  etiquetas: Referencia[];
  creadoPor: Referencia | null;
  abiertoEn: string;
  cerradoEn: string | null;
  ultimaActividadEn: string;
  totalComentarios: number;
  totalImagenes: number;
}

export interface TicketsQuery extends ListQuery<OrdenTicket> {
  bandeja?: BandejaTicket;
  tecnicoIds?: number[];
  sinTecnico?: boolean;
  sectorIds?: number[];
  etiquetaIds?: number[];
  prioridades?: PrioridadTicket[];
  clienteId?: number;
  creadoPorId?: number;
  creadoPorMi?: boolean;
  asignadosAMi?: boolean;
  fechaDe?: FechaTicket;
  desde?: string;
  hasta?: string;
}

/** `GET /ticket-soporte/contadores`: cuántos hay en cada bandeja con los mismos filtros. */
export interface ContadoresTicket {
  activos: number;
  abiertos: number;
  enProceso: number;
  enRevision: number;
  resueltos: number;
  cancelados: number;
  todos: number;
}

/** `GET /ticket-soporte/opciones-filtro`. */
export interface OpcionesTicket {
  tecnicos: (Referencia & { rol: string })[];
  sectores: (Referencia & { municipio: string })[];
  etiquetas: Referencia[];
  soluciones: (Referencia & { descripcion: string | null })[];
}

/** `POST /ticket-soporte`. Los opcionales vacíos no se envían. */
export interface CrearTicket {
  titulo: string;
  descripcion?: string;
  clienteId?: number;
  prioridad: PrioridadTicket;
  tecnicoId?: number;
  apoyoIds?: number[];
  etiquetaIds?: number[];
  fijado?: boolean;
  telefonoTemporal?: string;
}

export type AccionTicket = 'INICIAR' | 'ENVIAR_REVISION' | 'DEVOLVER' | 'RESOLVER' | 'CANCELAR' | 'REABRIR';

export interface ArchivoClienteTicket {
  id: number;
  url: string;
  titulo: string | null;
  descripcion: string | null;
  creadoEn: string;
}

export interface ClienteDetalleTicket extends NonNullable<Ticket['cliente']> {
  telefonoReferencia: string | null;
  municipio: string | null;
  departamento: string | null;
  observaciones: string | null;
  archivos: ArchivoClienteTicket[];
}

/** `GET /ticket-soporte/:id`. `acciones` y los `puede…` valen para quien pregunta. */
export interface TicketDetalle extends Omit<Ticket, 'cliente'> {
  cliente: ClienteDetalleTicket | null;
  fechas: { asignadoEn: string | null; iniciadoEn: string | null; entregadoEn: string | null };
  cancelacion: { fecha: string; motivo: string | null; por: Referencia | null } | null;
  resumen: {
    solucion: Referencia | null;
    resueltoComo: string | null;
    notasInternas: string | null;
    tiempoTotalMinutos: number | null;
    tiempoTecnicoMinutos: number | null;
    numeroReaperturas: number;
  } | null;
  /** `minutos: null` es «sin registro», no cero. */
  tiempoTrabajado: { minutos: number | null; corriendoDesde: string | null };
  acciones: AccionTicket[];
  puedeEditar: boolean;
  puedeAsignar: boolean;
}

/** `PATCH /ticket-soporte/:id`: solo lo cambiado; `null` quita el dato. */
export interface ActualizarTicket {
  titulo?: string;
  descripcion?: string | null;
  prioridad?: PrioridadTicket;
  fijado?: boolean;
  clienteId?: number | null;
  tecnicoId?: number | null;
  apoyoIds?: number[];
  etiquetaIds?: number[];
}

export interface ResolverTicket {
  solucionId?: number;
  resueltoComo?: string;
  notasInternas?: string;
}

/** Cada acción y lo que su ruta admite en el cuerpo. */
export type MoverTicket =
  | { accion: 'INICIAR' | 'ENVIAR_REVISION' | 'DEVOLVER' | 'REABRIR' }
  | { accion: 'RESOLVER'; body: ResolverTicket }
  | { accion: 'CANCELAR'; body: { motivo: string } };

interface ActividadBase {
  id: number;
  fecha: string;
  autor: { id: number | null; nombre: string; avatarUrl: string | null };
  puedeEditar: boolean;
  puedeEliminar: boolean;
}

export interface ActividadEvento extends ActividadBase {
  tipo: 'EVENTO';
  evento: string;
  texto: string | null;
}

export interface ActividadComentario extends ActividadBase {
  tipo: 'COMENTARIO';
  texto: string;
  editadoEn: string | null;
  imagenes: { id: number; url: string }[];
  eliminado: { fecha: string; por: string | null } | null;
}

/** Un renglón de la vida del ticket: `GET /ticket-soporte/:id/actividad`. */
export type ActividadTicket = ActividadEvento | ActividadComentario;

/** El técnico en metas y métricas de soporte. */
export type TecnicoMetrica = TecnicoTicket & { activo: boolean };

export interface MetricaTecnico {
  tecnico: TecnicoMetrica;
  totalTickets: number;
  resueltos: number;
  pendientes: number;
  tasaResolucion: number;
  horasPromedio: number | null;
  resueltosPorDia: number;
  proyeccion: number;
}

/** `GET /ticket-metrica/resueltos-por-dia`. `total` son tickets distintos: uno compartido cuenta una vez. */
export interface ResueltosPorDia {
  mes: string;
  /** Quienes resolvieron algo en el mes. */
  tecnicos: TecnicoMetrica[];
  dias: { fecha: string; total: number; porTecnico: { tecnicoId: number; resueltos: number }[] }[];
}

/** `GET /ticket-metrica/resumen`. */
export interface ResumenMetricasTickets {
  mes: string;
  desde: string;
  hasta: string;
  diasTotales: number;
  diasTranscurridos: number;
  resueltosDelMes: number;
  ahora: { activos: number; enProceso: number; resueltosHoy: number; asignadosHoy: number };
  tecnicos: MetricaTecnico[];
}
