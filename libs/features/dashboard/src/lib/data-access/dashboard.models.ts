/** Respuestas de `/dashboard/*` (docs/api/dashboard.md), con los nombres del servidor. */
import type { PrioridadTicket } from '@nova/shared/models';

export interface Periodo {
  desde: string;
  hasta: string;
  zonaHoraria: string;
}

export interface ClientesPorServicio {
  activos: number;
  suspendidos: number;
  pendientesActivacion: number;
  enInstalacion: number;
  desinstalados: number;
}

export interface ClientesPorCobranza {
  alDia: number;
  pagoPendiente: number;
  atrasados: number;
  morosos: number;
}

export interface ResumenDashboard {
  periodo: Periodo;
  clientes: {
    resumen: { totalEnSistema: number; carteraActual: number };
    servicio: ClientesPorServicio;
    cobranza: ClientesPorCobranza;
  };
  facturacion: {
    facturasEmitidasMes: number;
    facturasPagadasMes: number;
    montoFacturadoMes: number;
    montoCobradoMes: number;
    montoPendienteMes: number;
  };
}

export interface CobrosDashboard {
  rutasActiva: { id: number; nombreRuta: string; cobrador: string; totalClientes: number }[];
  /** `cantidad` = facturas sin pagar. */
  morosoTop: { id: number; nombre: string; cantidad: number }[];
}

export interface ImportesFacturacion {
  facturas: number;
  facturado: number;
  pagado: number;
  pendiente: number;
  /** Dinero recibido en el periodo, sea de la factura que sea. */
  cobrado: number;
  pagos: number;
}

export interface FacturacionMensual {
  periodo: Periodo;
  meses: (ImportesFacturacion & { mes: string })[];
  totales: ImportesFacturacion;
}

export interface CobradoPorMetodo {
  periodo: Periodo;
  metodos: { metodo: string; nombre: string; pagos: number; monto: number }[];
  /** Una columna por cada `metodo` usado, con su monto. */
  meses: ({ mes: string } & Record<string, number | string>)[];
  totales: { pagos: number; monto: number };
}

export interface ResumenDeuda {
  facturas: number;
  clientes: number;
  monto: number;
}

export type TramoDeuda = 'POR_VENCER' | 'DE_1_A_30' | 'DE_31_A_60' | 'DE_61_A_90' | 'MAS_DE_90' | 'SIN_FECHA';

export interface DeudaAntiguedad {
  corte: string;
  tramos: (ResumenDeuda & { tramo: TramoDeuda; nombre: string })[];
  totales: ResumenDeuda & { vencido: number };
  desinstalados: ResumenDeuda;
}

export interface CifrasPlan {
  clientesFacturables: number;
  clientesSuspendidos: number;
  ingresoMensualEsperado: number;
}

export interface ClientesPorPlan {
  planes: (CifrasPlan & { planId: number; nombre: string; precio: number })[];
  activosSinFacturar: { sinPlan: number; sinZona: number; conFechaDeDesinstalacion: number };
  totales: CifrasPlan;
}

export const AGRUPACIONES_UBICACION = ['ZONA', 'SECTOR', 'MUNICIPIO'] as const;
export type AgrupacionUbicacion = (typeof AGRUPACIONES_UBICACION)[number];

export interface CifrasUbicacion {
  clientes: number;
  clientesConDeudaVencida: number;
  deuda: number;
  deudaVencida: number;
}

export interface ClientesPorUbicacion {
  agrupar: AgrupacionUbicacion;
  corte: string;
  /** Llegan ordenados de más a menos clientes; `id: null` = sin ese dato. */
  grupos: (CifrasUbicacion & { id: number | null; nombre: string })[];
  totales: CifrasUbicacion;
}

/** Un mes cerrado; sin foto, todas las cifras llegan `null`. */
export type MesCartera = { mes: string; tomadaEn: string | null } & Record<
  | keyof ClientesPorServicio
  | keyof ClientesPorCobranza
  | 'totalClientes'
  | 'facturasConDeuda'
  | 'clientesConDeuda'
  | 'clientesConDeudaVencida'
  | 'deuda'
  | 'deudaVencida'
  | 'deudaDesinstalados',
  number | null
>;

export interface EvolucionCartera {
  periodo: Periodo;
  meses: MesCartera[];
}

export interface ConteoInstalaciones {
  instalaciones: number;
  desinstalaciones: number;
}

export interface InstalacionesMes {
  periodo: Periodo;
  totales: ConteoInstalaciones & { balance: number };
  actividadDiaria: (ConteoInstalaciones & { fecha: string })[];
}

export interface InstalacionesHistoricas {
  periodo: Periodo & { meses: number };
  totales: ConteoInstalaciones & {
    balance: number;
    promedioInstalacionesMes: number;
    promedioDesinstalacionesMes: number;
  };
  actividadMensual: (ConteoInstalaciones & { mes: string; balance: number })[];
}

export const PRESETS_ACTIVIDAD = ['7D', '30D', '12M', 'HISTORICO', 'CUSTOM'] as const;
export type PresetActividad = (typeof PRESETS_ACTIVIDAD)[number];

export interface ActividadTicketsQuery {
  preset: PresetActividad;
  /** Solo con `CUSTOM`. */
  desde?: string;
  hasta?: string;
}

export type ConteoPorPrioridad = Record<PrioridadTicket, number>;

export interface ComparacionPeriodos {
  actual: number;
  anterior: number;
  variacionPorcentaje: number | null;
}

export interface ActividadTickets {
  periodo: Periodo & { preset: PresetActividad; granularidad: string; puntos: number };
  resumen: {
    creados: number;
    resueltos: number;
    pendientesActuales: number;
    urgentesPendientes: number;
    altosPendientes: number;
    pendientesMas48Horas: number;
  };
  tiempos: { promedioResolucionMinutos: number | null; promedioPrimeraAtencionMinutos: number | null };
  prioridades: {
    creadosPeriodo: ConteoPorPrioridad;
    resueltosPeriodo: ConteoPorPrioridad;
    pendientesActuales: ConteoPorPrioridad;
  };
  comparativa: {
    periodoAnterior: { desde: string; hasta: string };
    creados: ComparacionPeriodos;
    resueltos: ComparacionPeriodos;
  } | null;
  actividad: {
    periodo: string;
    creados: number;
    resueltos: number;
    prioridades: { creados: ConteoPorPrioridad; resueltos: ConteoPorPrioridad };
  }[];
}

export interface ActividadDiaTecnico {
  fecha: string;
  /** Texto del eje tal como lo manda el servidor ("lun 2"). */
  etiqueta: string;
  tickets: number;
  instalaciones: number;
  total: number;
}

export interface PeriodoTecnico {
  inicioMes: string;
  finMes: string;
  diasTranscurridos: number;
  zonaHoraria: string;
}

export interface PanelTecnico {
  tecnico: { id: number; nombre: string; correo: string; rol: string; activo: boolean };
  periodo: PeriodoTecnico;
  cargaActual: {
    ticketsPendientes: number;
    ticketsListosParaTrabajar: number;
    ticketsUrgentes: number;
    ticketsConMas48Horas: number;
    instalacionesPendientes: number;
    instalacionesProgramadasHoy: number;
    instalacionesAtrasadas: number;
  };
  productividadMes: {
    ticketsResueltos: number;
    instalacionesCompletadas: number;
    trabajosCompletados: number;
    diasConActividad: number;
    promedioTicketsPorDia: number;
    ritmoSemanalTickets: number;
    promedioTrabajosPorDiaActivo: number;
  };
  tiempos: { promedioResolucionTicketMinutos: number | null; promedioInstalacionMinutos: number | null };
  resumenActividad: {
    diaMasProductivo: ActividadDiaTecnico | null;
    diaMenosProductivoConActividad: ActividadDiaTecnico | null;
  };
  actividadDiaria: ActividadDiaTecnico[];
}
