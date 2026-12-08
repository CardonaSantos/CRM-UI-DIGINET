import { ESTADOS_CLIENTE, ESTADOS_COBRANZA, ESTADO_CLIENTE, ESTADO_COBRANZA, type EstadoCliente, type EstadoCobranza } from '@nova/core/catalogs';
import type { EstadoFactura } from '@nova/core/facturacion';
import type { AppStatusStyle } from '@nova/app';
import type { ListQuery, Referencia } from '@nova/shared/models';

// Los comparten clientes y rutas de cobro: viven en el catálogo.
export { ESTADOS_CLIENTE, ESTADOS_COBRANZA, ESTADO_CLIENTE, ESTADO_COBRANZA, type EstadoCliente, type EstadoCobranza };

export const CLASIFICACIONES_CREDITO = ['CONFIABLE', 'RIESGO_MEDIO', 'RIESGO_ALTO', 'NO_APROBABLE'] as const;
export type ClasificacionCredito = (typeof CLASIFICACIONES_CREDITO)[number];

export const CLASIFICACION_CREDITO: Record<ClasificacionCredito, AppStatusStyle> = {
  CONFIABLE: { label: 'Confiable', tone: 'success' },
  RIESGO_MEDIO: { label: 'Riesgo medio', tone: 'warning' },
  RIESGO_ALTO: { label: 'Riesgo alto', tone: 'danger' },
  NO_APROBABLE: { label: 'No aprobable', tone: 'danger' },
};

export const MODOS_CORTE = ['DESACTIVADO', 'SOLO_LISTA', 'CON_APROBACION', 'AUTOMATICO'] as const;
export type ModoCorte = (typeof MODOS_CORTE)[number];

export const MODO_CORTE: Record<ModoCorte, AppStatusStyle> = {
  DESACTIVADO: { label: 'Sin corte', tone: 'neutral' },
  SOLO_LISTA: { label: 'Solo lista', tone: 'info' },
  CON_APROBACION: { label: 'Con aprobación', tone: 'warning' },
  AUTOMATICO: { label: 'Automático', tone: 'danger' },
};

export const CUENTA_PPPOE = ['CON_CUENTA', 'SIN_CUENTA'] as const;
export type CuentaPppoe = (typeof CUENTA_PPPOE)[number];

export interface ZonaCliente extends Referencia {
  diaPago: number;
  diaGeneracionFactura: number;
  diaCorte: number | null;
  corte: {
    modo: ModoCorte;
    facturasVencidas: number | null;
    diasGracia: number | null;
  };
}

export interface Cliente {
  id: number;
  nombreCompleto: string;
  estadoCliente: EstadoCliente;
  estadoCobranza: EstadoCobranza;
  telefono: string | null;
  dpi: string | null;
  direccion: string | null;
  creadoEn: string;
  actualizadoEn: string;
  departamento: Referencia | null;
  municipio: Referencia | null;
  sector: Referencia | null;
  facturacionZona: ZonaCliente | null;
  direccionIp: string | null;
  asesor: Referencia | null;
  router: Referencia | null;
  excluidoDelCorte: boolean;
  cuentaPppoe: { usuario: string; estado: string } | null;
  saldoPendiente: number;
  facturasPendientes: number;
  servicioInternet: {
    id: number;
    nombre: string;
    velocidad: string | null;
    precio: number;
    estado: string;
  } | null;
  clasificacionCredito: {
    puntualidadPct: number;
    promedioAtraso: number;
    medianaAtraso: number;
    rachaActual: number;
    score: number;
    clasificacion: ClasificacionCredito;
  };
}

/** Cartera completa del servidor, sin los filtros de la tabla. */
export interface ResumenCartera {
  activos: number;
  pagoPendiente: number;
  atrasados: number;
  morosos: number;
}

export interface ClientesPagina {
  data: Cliente[];
  meta: { total: number; page: number; limit: number; totalPages: number };
  resumen: ResumenCartera;
}

/** Filtros de la lista: el servidor no ordena por columna, solo `sortDir`. */
export interface ClientesQuery extends Omit<ListQuery, 'sortBy'> {
  departamentoId?: number | null;
  municipioId?: number | null;
  sectorId?: number | null;
  zonaId?: number | null;
  servicioInternetId?: number | null;
  routerId?: number | null;
  asesorId?: number | null;
  estado?: EstadoCliente | null;
  estadoCobranza?: EstadoCobranza | null;
  conSaldo?: boolean | null;
  excluidoCorte?: boolean | null;
  pppoe?: CuentaPppoe | null;
}

export interface ExclusionCorte {
  clienteId: number;
  excluido: boolean;
  motivo: string | null;
  excluidoPorId: number | null;
  excluidoEn: string | null;
}

export interface EliminarClienteBody {
  motivo?: string;
  comentario?: string;
}

/** Contactos adicionales al teléfono principal y a la referencia, que viven en el cliente. */
export const RELACIONES_CONTACTO = ['FAMILIAR', 'CONYUGE', 'TRABAJO', 'VECINO', 'PAGADOR', 'OTRO'] as const;
export type RelacionContacto = (typeof RELACIONES_CONTACTO)[number];

export const RELACION_CONTACTO: Record<RelacionContacto, string> = {
  FAMILIAR: 'Familiar',
  CONYUGE: 'Cónyuge',
  TRABAJO: 'Trabajo',
  VECINO: 'Vecino',
  PAGADOR: 'Quien paga',
  OTRO: 'Otro',
};

/** Máximo por cliente; el servidor responde `CLIENTE_CONTACTOS_LIMITE` al pasarlo. */
export const MAX_CONTACTOS = 10;

export interface ContactoDatos {
  nombre: string;
  telefono: string;
  relacion: RelacionContacto;
  whatsapp: boolean;
  nota: string | null;
}

export interface ContactoCliente extends ContactoDatos {
  id: number;
  clienteId: number;
  creadoEn: string;
  actualizadoEn: string;
}

/** Con qué estado puede nacer un cliente. */
export const ESTADOS_ALTA = ['ACTIVO', 'PENDIENTE_ACTIVO', 'EN_INSTALACION'] as const;
export type EstadoAlta = (typeof ESTADOS_ALTA)[number];

/** Alta: lo que no va, no se envía. Sin router: del acceso se encarga PPPoE. */
export interface ClienteBody {
  nombre: string;
  apellidos?: string;
  estado?: EstadoAlta;
  ip: string;
  telefono?: string;
  direccion?: string;
  dpi?: string;
  observaciones?: string;
  contactoReferenciaNombre?: string;
  contactoReferenciaTelefono?: string;
  contactos?: (Omit<ContactoDatos, 'nota'> & { nota?: string })[];
  contrasenaWifi?: string;
  ssidRouter?: string;
  fechaInstalacion?: string;
  zonaFacturacionId: number;
  servicioWifiId: number;
  municipioId: number;
  departamentoId: number;
  sectorId?: number;
  asesorId?: number;
  servicesIds: number[];
  coordenadas?: string[];
}

/** Edición: solo lo que cambió. Texto vacío lo quita; `sectorId` y `fechaInstalacion` admiten `null`. */
export interface ClienteCambios {
  nombre?: string;
  estado?: EstadoCliente;
  enviarRecordatorio?: boolean;
  apellidos?: string;
  dpi?: string;
  telefono?: string;
  direccion?: string;
  observaciones?: string;
  contactoReferenciaNombre?: string;
  contactoReferenciaTelefono?: string;
  contrasenaWifi?: string;
  ssidRouter?: string;
  fechaInstalacion?: string | null;
  asesorId?: number;
  sectorId?: number | null;
  municipioId?: number;
  departamentoId?: number;
  zonaFacturacionId?: number;
  servicioWifiId?: number;
  servicesIds?: number[];
  coordenadas?: string[];
}

export interface ClienteGuardado {
  id: number;
  nombre: string;
  apellidos: string | null;
  estadoCliente: EstadoCliente;
  estadoCobranza: EstadoCobranza;
  actualizadoEn: string;
}

/** Lo que el servidor devuelve para llenar el formulario de edición. */
export interface ClienteEdicion {
  id: number;
  nombre: string;
  apellidos: string | null;
  telefono: string | null;
  direccion: string | null;
  dpi: string | null;
  enviarRecordatorio: boolean;
  observaciones: string | null;
  contactoReferenciaNombre: string | null;
  contactoReferenciaTelefono: string | null;
  contactos: ContactoCliente[];
  estado: EstadoCliente;
  estadoCobranza: EstadoCobranza;
  /** `[latitud, longitud]` o vacío. */
  coordenadas: string[];
  ip: string;
  gateway: string;
  mascara: string;
  contrasenaWifi: string | null;
  ssidRouter: string | null;
  fechaInstalacion: string | null;
  departamento: Referencia | null;
  municipio: Referencia | null;
  sector: Referencia | null;
  zonaFacturacion: Referencia | null;
  servicioWifi: (Referencia & { velocidad: string | null }) | null;
  servicios: Referencia[];
  mikrotik: Referencia | null;
}

/** El cliente cambió mientras se editaba: hay que volver a leerlo. */
export const CLIENTE_MODIFICADO = 'CLIENTE_MODIFICADO';
/** El estado lo mueve PPPoE: se marca en el selector de estado. */
export const CLIENTE_ESTADO_PPPOE = 'CLIENTE_ESTADO_DEPENDE_PPPOE';
/** Ya no existe o está eliminado: no hay nada que corregir en el formulario. */
export const CLIENTE_DESAPARECIDO: readonly string[] = ['CLIENTE_NO_ENCONTRADO', 'CLIENTE_ELIMINADO'];

/** Una cifra o texto con nombre, como lo manda el servidor en la ficha. */
interface Nombrado {
  id: number;
  nombre: string;
}

export const CATEGORIA_IMAGEN: Record<string, string> = {
  CLIENTE_GENERAL: 'General',
  CLIENTE_CONTRATO: 'Contrato',
  CLIENTE_INSTALACION: 'Instalación',
  CLIENTE_DESINSTALACION: 'Desinstalación',
  CLIENTE_ELIMINACION: 'Eliminación',
  SOPORTE_TICKET: 'Soporte',
  OTRO: 'Otro',
};

export interface ImagenCliente {
  id: number;
  categoria: string;
  cdnUrl: string;
  descripcion: string;
  estado: string;
  etiqueta: string;
  titulo: string;
  customerId: number;
}

export interface FacturaCliente {
  id: number;
  monto: number;
  fechaEmision: string;
  fechaPagada: string | null;
  fechaVencimiento: string | null;
  pagada: boolean;
  estado: EstadoFactura;
  periodo: string | null;
  creador: { id: number; nombre: string; rol: string } | null;
  pagos: {
    fechaPago: string;
    metodoPago: string;
    montoPagado: number;
    cobrador: { id: number; nombreCobrador: string; rol: string } | null;
  }[];
}

export interface TicketCliente {
  id: number;
  titulo: string | null;
  descripcion: string | null;
  estado: string;
  prioridad: string;
  fechaApertura: string;
  fechaCierre: string | null;
  etiquetas: Nombrado[];
  fechaInicioAtencion: string | null;
  fechaResolucionTecnico: string | null;
  resumen: { tiempoTotalMinutos: number | null; resueltoComo: string | null; reabierto: boolean; numeroReaperturas: number; notasInternas: string | null } | null;
  seguimientos: SeguimientoTicket[];
  creadoPro: Nombrado | null;
  tecnico: Nombrado | null;
  acompanantes: Nombrado[];
}

/** Un comentario del ticket. `usuario.id` es -1 si el autor ya no existe. */
export interface SeguimientoTicket {
  id: number;
  descripcion: string;
  creadoEn: string;
  usuario: { id: number; nombre: string; rol: string | null; perfil: { avatar: string | null } };
}

/** La ficha: `GET /internet-customer/get-customer-details/:id`. La IP viene como `IP` (nombre histórico). */
export interface ClienteFicha {
  id: number;
  nombre: string;
  apellidos: string;
  telefono: string | null;
  direccion: string | null;
  dpi: string | null;
  observaciones: string | null;
  contactoReferenciaNombre: string | null;
  contactoReferenciaTelefono: string | null;
  contactos: ContactoCliente[];
  estadoCliente: EstadoCliente;
  estadoCobranza: EstadoCobranza;
  estadoServicioMikrotik: string;
  servicioEstado: boolean;
  contrasenaWifi: string | null;
  ssidRouter: string | null;
  fechaInstalacion: string | null;
  creadoEn: string;
  actualizadoEn: string;
  eliminadoEn: string | null;
  exclusionCorte: { excluido: boolean; motivo: string | null; excluidoPorId: number | null; excluidoEn: string | null };
  imagenes: ImagenCliente[];
  asesor: Nombrado | null;
  servicio: { id: number; nombre: string; precio: number; velocidad: string | null } | null;
  municipio: Nombrado | null;
  departamento: Nombrado | null;
  sector: Nombrado | null;
  empresa: Nombrado | null;
  mikrotik: Nombrado | null;
  /** La cuenta PPPoE vigente (sin credenciales). Servidores anteriores a `cliente #4` no lo mandan. */
  cuentaPppoe?: { usuario: string; estado: string } | null;
  IP: { id: number; direccion: string | null; mascara: string | null; gateway: string | null } | null;
  ubicacion: { id: number; latitud: number | null; longitud: number | null } | null;
  facturacionZona: {
    id: number;
    nombre: string;
    enviarRecordatorio: boolean;
    diaPago: number | null;
    diaGeneracionFactura: number | null;
    diaCorte: number | null;
    corte: { modo: ModoCorte; facturasVencidas: number | null; diasGracia: number | null };
  } | null;
  contratoServicioInternet: {
    id: number;
    costoInstalacion: number | null;
    fechaInstalacionProgramada: string | null;
    fechaPago: string | null;
  } | null;
  saldoCliente: { saldoPendiente: number; totalPagos: number; ultimoPago: string | null };
  ticketSoporte: TicketCliente[];
  facturaInternet: FacturaCliente[];
  clienteServicio: { id: number; servicio: { id: number; nombre: string; tipo: string | null; precio: number }; fechaContratacion: string | null }[];
}


/** Un mes (`mesFin` ausente) o un rango de meses de un mismo año. */
export interface GenerarFacturasBody {
  clienteId: number;
  anio: number;
  mes: number;
  mesFin?: number;
}

export interface FacturaGenerada {
  id: number;
  clienteId: number;
  periodo: string;
  estadoFacturaInternet: EstadoFactura;
  montoPago: number;
  saldoPendiente: number;
}

/** Estilo de un valor que el servidor pueda ampliar: si no se conoce, se muestra tal cual y en neutro. */
export function estiloDe(mapa: Record<string, AppStatusStyle>, clave: string | null | undefined): AppStatusStyle {
  if (!clave) return { label: '—', tone: 'neutral' };
  return mapa[clave] ?? { label: clave, tone: 'neutral' };
}

export const ESTADO_TICKET: Record<string, AppStatusStyle> = {
  NUEVO: { label: 'Nuevo', tone: 'info' },
  ABIERTA: { label: 'Abierto', tone: 'info' },
  EN_PROCESO: { label: 'En proceso', tone: 'warning' },
  PENDIENTE: { label: 'Pendiente', tone: 'warning' },
  PENDIENTE_CLIENTE: { label: 'Espera al cliente', tone: 'warning' },
  PENDIENTE_TECNICO: { label: 'Espera al técnico', tone: 'warning' },
  PENDIENTE_REVISION: { label: 'En revisión', tone: 'info' },
  RESUELTA: { label: 'Resuelto', tone: 'success' },
  CERRADO: { label: 'Cerrado', tone: 'neutral' },
  ARCHIVADA: { label: 'Archivado', tone: 'neutral' },
  CANCELADA: { label: 'Cancelado', tone: 'neutral' },
};

/** Estados de un ticket que todavía piden trabajo. */
export const TICKET_ACTIVO: readonly string[] = ['NUEVO', 'ABIERTA', 'EN_PROCESO', 'PENDIENTE', 'PENDIENTE_CLIENTE', 'PENDIENTE_TECNICO', 'PENDIENTE_REVISION'];

export const PRIORIDAD_TICKET: Record<string, AppStatusStyle> = {
  BAJA: { label: 'Baja', tone: 'neutral' },
  MEDIA: { label: 'Media', tone: 'info' },
  ALTA: { label: 'Alta', tone: 'warning' },
  URGENTE: { label: 'Urgente', tone: 'danger' },
};

export const TIPOS_CAMBIO = [
  'CAMBIO_ESTADO',
  'DESINSTALACION',
  'REINSTALACION',
  'SOFT_DELETE',
  'RESTAURACION',
  'WHATSAPP_ACTIVADO',
  'WHATSAPP_DESACTIVADO',
  'OTRO',
  'EXCLUSION_CORTE',
  'FIN_EXCLUSION_CORTE',
] as const;
export type TipoCambio = (typeof TIPOS_CAMBIO)[number];

export const TIPO_CAMBIO: Record<TipoCambio, Required<AppStatusStyle> & { icon: string }> = {
  CAMBIO_ESTADO: { label: 'Cambio de estado', tone: 'info', icon: 'lucideRefreshCw' },
  DESINSTALACION: { label: 'Desinstalación', tone: 'danger', icon: 'lucidePlugZap' },
  REINSTALACION: { label: 'Reinstalación', tone: 'success', icon: 'lucideWifi' },
  SOFT_DELETE: { label: 'Eliminado', tone: 'danger', icon: 'lucideTrash2' },
  RESTAURACION: { label: 'Restaurado', tone: 'success', icon: 'lucideRotateCcw' },
  WHATSAPP_ACTIVADO: { label: 'WhatsApp activado', tone: 'success', icon: 'lucideMessageCircle' },
  WHATSAPP_DESACTIVADO: { label: 'WhatsApp desactivado', tone: 'warning', icon: 'lucideMessageCircle' },
  OTRO: { label: 'Otro cambio', tone: 'neutral', icon: 'lucideCircleHelp' },
  EXCLUSION_CORTE: { label: 'Excluido del corte', tone: 'warning', icon: 'lucideScissors' },
  FIN_EXCLUSION_CORTE: { label: 'Vuelve al corte', tone: 'info', icon: 'lucideScissors' },
};

export interface HistorialCliente {
  id: number;
  tipoCambio: TipoCambio;
  estadoAnterior: string | null;
  estadoNuevo: string | null;
  eliminadoAnterior: boolean | null;
  eliminadoNuevo: boolean | null;
  whatsappActivoAnterior: boolean | null;
  whatsappActivoNuevo: boolean | null;
  motivo: string | null;
  descripcion: string | null;
  cambiadoPor: Referencia | null;
  creadoEn: string;
}

export const TIPOS_COMUNICACION = ['FACTURA_GENERADA', 'RECORDATORIO_1', 'RECORDATORIO_2', 'DIA_PAGO', 'AVISO_MORA', 'SUSPENSION', 'REACTIVACION'] as const;
export type TipoComunicacion = (typeof TIPOS_COMUNICACION)[number];
export const TIPO_COMUNICACION: Record<TipoComunicacion, string> = {
  FACTURA_GENERADA: 'Factura generada',
  RECORDATORIO_1: 'Primer recordatorio',
  RECORDATORIO_2: 'Segundo recordatorio',
  DIA_PAGO: 'Día de pago',
  AVISO_MORA: 'Aviso de mora',
  SUSPENSION: 'Suspensión',
  REACTIVACION: 'Reactivación',
};

export const ESTADOS_COMUNICACION = ['PENDIENTE', 'ENVIANDO', 'ENVIADA', 'FALLIDA', 'OMITIDA', 'NO_ENTREGABLE', 'SIN_CONFIRMAR'] as const;
export type EstadoComunicacion = (typeof ESTADOS_COMUNICACION)[number];
export const ESTADO_COMUNICACION: Record<EstadoComunicacion, AppStatusStyle> = {
  PENDIENTE: { label: 'Pendiente', tone: 'warning' },
  ENVIANDO: { label: 'Enviando', tone: 'info' },
  ENVIADA: { label: 'Enviada', tone: 'success' },
  FALLIDA: { label: 'Fallida', tone: 'danger' },
  OMITIDA: { label: 'Omitida', tone: 'neutral' },
  NO_ENTREGABLE: { label: 'No entregable', tone: 'danger' },
  SIN_CONFIRMAR: { label: 'Sin confirmar', tone: 'warning' },
};

/** Por qué no se envió un mensaje. */
export const MOTIVO_COMUNICACION: Record<string, string> = {
  CLIENTE_ELIMINADO: 'El cliente está eliminado',
  CLIENTE_SIN_RECORDATORIOS: 'El cliente no recibe recordatorios',
  WHATSAPP_DESACTIVADO: 'WhatsApp desactivado',
  SIN_TELEFONO_VALIDO: 'Sin teléfono válido',
  PLANTILLA_NO_CONFIGURADA: 'Plantilla no configurada',
  REINTENTOS_AGOTADOS: 'Se agotaron los reintentos',
  SIN_ENTREGA_EN_24_HORAS: 'Sin entrega en 24 horas',
  ENVIO_SIN_CONFIRMAR: 'Envío sin confirmar',
};

export interface ComunicacionCliente {
  id: number;
  tipo: TipoComunicacion;
  estado: EstadoComunicacion;
  motivo: string | null;
  plantilla: string | null;
  destinos: string[];
  intentos: number;
  errorCodigo: string | null;
  programadaPara: string;
  primerIntentoEn: string | null;
  enviadaEn: string | null;
  facturaInternetId: number | null;
  creadoEn: string;
}

/** Página de una bitácora del cliente. `page` empieza en 1. */
export interface BitacoraQuery {
  page: number;
  limit: number;
  sortDir?: 'asc' | 'desc';
  tipos?: string[];
  estados?: string[];
}

