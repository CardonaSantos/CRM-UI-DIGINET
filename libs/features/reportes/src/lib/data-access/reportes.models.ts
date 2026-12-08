/** Cada reporte descarga un Excel. Los vacíos no se envían: el servidor rechaza lo que no declara. */
export interface ReporteClientesQuery {
  search?: string;
  estado?: string;
  estadoCobranza?: string;
  servicioInternetId?: number;
  departamentoId?: number;
  municipioId?: number;
  sectorId?: number;
  /** `YYYY-MM-DD`. */
  fechaCreadoDesde?: string;
  fechaCreadoHasta?: string;
  incluirEliminados?: boolean;
}

export interface ReporteFacturacionQuery {
  /** Periodos `YYYYMM`. */
  periodoDesde?: string;
  periodoHasta?: string;
  mesesProyeccion?: number;
  estadosFactura?: string[];
  zonaIds?: number[];
  metodosPago?: string[];
  origenesPago?: string[];
  cobradorIds?: number[];
}

export interface ReporteTicketsQuery {
  fechaDesde?: string;
  fechaHasta?: string;
  agrupacion?: string;
  /** Qué día decide si un ticket entra al rango. Sin valor, el de apertura. */
  modoFecha?: string;
  estados?: string[];
  prioridades?: string[];
  etiquetaIds?: number[];
  tecnicoIds?: number[];
}

/** Trabajos terminados por técnico en un rango de días. Sin fechas, el mes en curso hasta hoy. */
export interface ReporteProductividadQuery {
  /** `YYYY-MM-DD`. */
  fechaDesde?: string;
  fechaHasta?: string;
  tecnicoIds?: number[];
}

/** Foto de hoy de clientes y cuentas PPPoE. Los filtros son opcionales. */
export interface ReportePppoeQuery {
  zonaIds?: number[];
  sectorIds?: number[];
  /** Solo afecta a la lista de clientes sin cuenta. */
  estadosCliente?: string[];
}

/** Un cliente por fila y un mes por columna. Sin meses, los últimos 6. */
export interface ReporteMatrizPagosQuery {
  /** `YYYYMM`. */
  periodoDesde?: string;
  periodoHasta?: string;
  zonaIds?: number[];
  sectorIds?: number[];
  clienteIds?: number[];
  soloConDeuda?: boolean;
}

/** Cartera de hoy por plan, más lo facturado y cobrado de los meses pedidos. Sin meses, el mes en curso. */
export interface ReporteIngresosPlanQuery {
  /** `YYYYMM`. */
  periodoDesde?: string;
  periodoHasta?: string;
  planIds?: number[];
  zonaIds?: number[];
}

/** Foto de hoy: sin fechas. Los filtros son opcionales. */
export interface ReporteMorosidadQuery {
  zonaIds?: number[];
  sectorIds?: number[];
  estadosCobranza?: string[];
  /** Atraso de la factura más antigua del cliente. */
  diasAtrasoMinimo?: number;
}

/** Cuadre de caja: pagos de un rango de días. Sin fechas, el mes en curso hasta hoy. */
export interface ReporteCobranzaQuery {
  /** `YYYY-MM-DD`. */
  fechaDesde?: string;
  fechaHasta?: string;
  metodosPago?: string[];
  origenesPago?: string[];
  cobradorIds?: number[];
}
