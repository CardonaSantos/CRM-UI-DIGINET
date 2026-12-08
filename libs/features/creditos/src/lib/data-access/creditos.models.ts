import type { AppStatusStyle } from '@nova/app';
import type { ListQuery } from '@nova/shared/models';

export const ESTADOS_CREDITO = ['ACTIVO', 'EN_MORA', 'COMPLETADO', 'CANCELADO'] as const;
export type EstadoCredito = (typeof ESTADOS_CREDITO)[number];

export const ESTADO_CREDITO: Record<EstadoCredito, AppStatusStyle> = {
  ACTIVO: { label: 'Activo', tone: 'info' },
  EN_MORA: { label: 'En mora', tone: 'danger' },
  COMPLETADO: { label: 'Completado', tone: 'success' },
  CANCELADO: { label: 'Cancelado', tone: 'neutral' },
};

export type EstadoCuota = 'PENDIENTE' | 'PARCIAL' | 'PAGADA' | 'VENCIDA';

export const ESTADO_CUOTA: Record<EstadoCuota, AppStatusStyle> = {
  PENDIENTE: { label: 'Pendiente', tone: 'warning' },
  PARCIAL: { label: 'Parcial', tone: 'info' },
  PAGADA: { label: 'Pagada', tone: 'success' },
  VENCIDA: { label: 'Vencida', tone: 'danger' },
};

export type EstadoMora = 'PENDIENTE' | 'PAGADA';

export const ESTADO_MORA: Record<EstadoMora, AppStatusStyle> = {
  PENDIENTE: { label: 'Pendiente', tone: 'danger' },
  PAGADA: { label: 'Pagada', tone: 'success' },
};

export type FrecuenciaPago = 'MENSUAL' | 'QUINCENAL' | 'SEMANAL' | 'CUSTOM';

export const FRECUENCIA_PAGO: Record<FrecuenciaPago, string> = {
  MENSUAL: 'Mensual',
  QUINCENAL: 'Quincenal',
  SEMANAL: 'Semanal',
  CUSTOM: 'A medida',
};

export type InteresTipo = 'FIJO' | 'VARIABLE';

export const INTERES_TIPO: Record<InteresTipo, string> = { FIJO: 'Fijo', VARIABLE: 'Variable' };

export type OrigenCredito = 'TIENDA' | 'CAMPO' | 'ONLINE' | 'REFERIDO' | 'USUARIO';

export const ORIGEN_CREDITO: Record<OrigenCredito, string> = {
  TIENDA: 'Tienda',
  CAMPO: 'Campo',
  ONLINE: 'En línea',
  REFERIDO: 'Referido',
  USUARIO: 'Usuario',
};

export interface PersonaRef {
  id: number;
  nombre: string;
}

export interface ProximaCuota {
  numeroCuota: number;
  fechaVenc: string;
  saldo: number;
}

/** Lo calcula el servidor: la pantalla no suma nada. */
export interface ResumenCredito {
  saldoPendiente: number;
  pagado: number;
  moraPendiente: number;
  cuotasPagadas: number;
  cuotasVencidas: number;
  proximaCuota: ProximaCuota | null;
}

export interface Credito {
  id: number;
  clienteId: number;
  clienteNombre: string;
  estado: EstadoCredito;
  montoCapital: number;
  montoTotal: number;
  montoCuota: number;
  engancheMonto: number;
  interesPorcentaje: number;
  interesMoraPorcentaje: number;
  interesTipo: InteresTipo;
  plazoCuotas: number;
  frecuencia: FrecuenciaPago;
  intervaloDias: number;
  fechaInicio: string;
  fechaFinEstimada: string;
  origenCredito: OrigenCredito;
  observaciones: string | null;
  creadoPor: PersonaRef | null;
  creadoEn: string;
  resumen: ResumenCredito;
}

export interface Mora {
  id: number;
  diasMora: number;
  interes: number;
  estado: EstadoMora;
  calculadoEn: string;
  pagadoEn: string | null;
}

export interface Cuota {
  id: number;
  numeroCuota: number;
  fechaVenc: string;
  montoCapital: number;
  montoInteres: number;
  montoTotal: number;
  montoPagado: number;
  estado: EstadoCuota;
  moras: Mora[];
}

export interface AplicacionPago {
  cuotaId: number;
  numeroCuota: number;
  monto: number;
}

export interface PagoCredito {
  id: number;
  montoTotal: number;
  fechaPago: string;
  metodoPago: string | null;
  referencia: string | null;
  observacion: string | null;
  registradoPor: PersonaRef | null;
  aplicaciones: AplicacionPago[];
}

export interface CreditoDetalle extends Credito {
  cuotas: Cuota[];
  pagos: PagoCredito[];
}

export interface CreditosFiltros {
  search?: string;
  clienteId?: number;
}

/** La ruta no declara `sortBy`: solo el sentido. */
export interface CreditosQuery extends CreditosFiltros, Omit<ListQuery, 'sortBy' | 'search'> {
  estados?: readonly EstadoCredito[];
}

export interface CreditosContadores {
  porEstado: Partial<Record<EstadoCredito, number>>;
  total: number;
}

export const CLASIFICACIONES = ['CONFIABLE', 'RIESGO_MEDIO', 'RIESGO_ALTO', 'NO_APROBABLE'] as const;
export type ClasificacionCliente = (typeof CLASIFICACIONES)[number];

export const CLASIFICACION_CLIENTE: Record<ClasificacionCliente, AppStatusStyle> = {
  CONFIABLE: { label: 'Confiable', tone: 'success' },
  RIESGO_MEDIO: { label: 'Riesgo medio', tone: 'warning' },
  RIESGO_ALTO: { label: 'Riesgo alto', tone: 'danger' },
  NO_APROBABLE: { label: 'No aprobable', tone: 'danger' },
};

export interface CalificacionCliente {
  facturasEvaluadas: number;
  puntualidadPct: number;
  promedioAtrasoDias: number;
  medianaAtrasoDias: number;
  aTiempoRecientes: number;
  puntaje: number;
  clasificacion: ClasificacionCliente;
}

export interface FacturaCalificada {
  facturaId: number;
  fechaVencimiento: string;
  fechaPagada: string;
  pagadaATiempo: boolean;
  diferenciaDias: number;
}

export interface CalificacionResponse {
  calificacion: CalificacionCliente;
  facturas: FacturaCalificada[];
}

export interface PagoNuevo {
  cuotaId: number;
  monto: number;
  fechaPago?: string;
  metodoPago: string;
  referencia?: string;
  observacion?: string;
}

export interface PagoRegistrado {
  pagoId: number;
  montoAplicado: number;
  cuota: { id: number; montoPagado: number; saldo: number; estado: EstadoCuota };
  credito: { id: number; estado: EstadoCredito };
}

export interface CreditoCambiado {
  credito: { id: number; estado: EstadoCredito };
}

export interface CuotaMedida {
  fechaVencimiento: string;
  montoCapital: number;
  montoInteres?: number;
}

export interface CreditoNuevo {
  clienteId: number;
  montoCapital: number;
  engancheMonto?: number;
  engancheFecha?: string;
  interesPorcentaje?: number;
  interesMoraPorcentaje?: number;
  interesTipo?: InteresTipo;
  frecuencia: FrecuenciaPago;
  plazoCuotas?: number;
  fechaInicio: string;
  origenCredito?: OrigenCredito;
  observaciones?: string;
  /** Solo con frecuencia `CUSTOM`. */
  cuotas?: CuotaMedida[];
}

export const TIPOS_ARCHIVO = ['DPI', 'CASA', 'NEGOCIO', 'RECIBO_LUZ', 'OTRO'] as const;
export type TipoArchivoExpediente = (typeof TIPOS_ARCHIVO)[number];

export const TIPO_ARCHIVO: Record<TipoArchivoExpediente, string> = {
  DPI: 'DPI',
  CASA: 'Casa',
  NEGOCIO: 'Negocio',
  RECIBO_LUZ: 'Recibo de luz',
  OTRO: 'Otro',
};

/** Lo que dice el servidor de límites del expediente (`archivo-expediente.policy`). */
export const LIMITES_EXPEDIENTE = { referencias: 10, archivosPorEnvio: 10, archivosTotal: 30, bytesPorArchivo: 10 * 1024 * 1024 } as const;

export interface ReferenciaExpediente {
  id: number;
  nombre: string;
  telefono: string;
  relacion: string;
}

export interface ArchivoExpediente {
  id: number;
  tipo: TipoArchivoExpediente;
  url: string;
  descripcion: string | null;
  mimeType: string;
  size: number;
  creadoEn: string;
}

export interface Expediente {
  id: number;
  clienteId: number;
  fuenteIngresos: string | null;
  tieneDeudas: boolean | null;
  detalleDeudas: string | null;
  referencias: ReferenciaExpediente[];
  archivos: ArchivoExpediente[];
  creadoEn: string;
  actualizadoEn: string;
}

export interface ExpedienteRespuesta {
  expediente: Expediente | null;
}

/** El PUT reemplaza datos y referencias: lo que no viaja se borra. */
export interface ExpedienteGuardar {
  fuenteIngresos?: string;
  tieneDeudas?: boolean;
  detalleDeudas?: string;
  referencias?: Omit<ReferenciaExpediente, 'id'>[];
}

export const TIPOS_PLANTILLA = ['CONTRATO', 'PAGARE'] as const;
export type TipoPlantillaLegal = (typeof TIPOS_PLANTILLA)[number];

export const TIPO_PLANTILLA: Record<TipoPlantillaLegal, string> = { CONTRATO: 'Contrato', PAGARE: 'Pagaré' };

export const LIMITES_PLANTILLA = { nombre: 150, version: 50, contenido: 50_000 } as const;

export interface PlantillaLegalResumen {
  id: number;
  tipo: TipoPlantillaLegal;
  nombre: string;
  version: string;
  activa: boolean;
  creadoEn: string;
  actualizadoEn: string;
}

export interface PlantillaLegal extends PlantillaLegalResumen {
  contenido: string;
}

export interface PlantillasQuery extends Omit<ListQuery, 'sortBy'> {
  tipo?: TipoPlantillaLegal;
  activa?: boolean;
}

export interface PlantillaLegalNueva {
  tipo: TipoPlantillaLegal;
  nombre: string;
  contenido: string;
  version: string;
}

export type PlantillaLegalCambios = Partial<Pick<PlantillaLegalNueva, 'nombre' | 'contenido' | 'version'>>;

/** Las variables que acepta una plantilla; las pide el servidor, no se copian. */
export interface VariableDocumento {
  clave: string;
  descripcion: string;
}

export interface DocumentoGenerado {
  plantilla: { id: number; tipo: TipoPlantillaLegal; nombre: string; version: string };
  creditoId: number;
  texto: string;
  /** Variables que no tenían dato: salen vacías en el texto. */
  sinResolver: string[];
}

export interface ContratoCredito {
  id: number;
  creditoId: number;
  contenido: string;
  version: string;
  firmadoEn: string | null;
  creadoEn: string;
  actualizadoEn: string;
}

export interface ContratoRespuesta {
  contrato: ContratoCredito | null;
}
