import type { EstadoFactura, PagoBase } from '@nova/core/facturacion';
import type { ListQuery, Paginated, Referencia } from '@nova/shared/models';

/** Una fila de `GET /facturacion/facturacion-to-table`. */
export interface Factura {
  id: number;
  estadoFacturaInternet: EstadoFactura;
  cliente: { id: number; nombre: string; telefono: string | null };
  direccionIp: string | null;
  sector: Referencia | null;
  municipioId: number | null;
  departamentoId: number | null;
  facturacionZonaId: number | null;
  montoPago: number;
  saldoPendiente: number;
  creadoEn: string;
  fechaPagoEsperada: string | null;
  /** Quienes cobraron algún pago, sin repetir. */
  cobradores: string[];
}

/** Totales con los filtros vigentes, sin contar el de estado ni las facturas anuladas. */
export interface ResumenFacturas {
  facturadas: number;
  cobradas: number;
  porCobrar: number;
  montoFacturado: number;
  montoCobrado: number;
  montoPorCobrar: number;
  /** Solo los pagos que cumplen quién cobró y las fechas; `null` sin esos filtros. */
  pagosFiltrados: { cantidad: number; monto: number } | null;
}

export interface FacturasPagina extends Paginated<Factura> {
  resumen: ResumenFacturas;
}

/** La lista solo ordena por emisión (`sortDir`): no admite `sortBy`. */
export interface FacturasQuery extends Omit<ListQuery, 'sortBy'> {
  zonaId?: number | null;
  departamentoId?: number | null;
  municipioId?: number | null;
  sectorId?: number | null;
  estado?: EstadoFactura | null;
  /** Mes facturado, `YYYY-MM`. */
  mes?: string | null;
  /** Quien registró algún pago. Junto con las fechas, se cumplen en un mismo pago. */
  cobradorId?: number | null;
  /** Días de pago `YYYY-MM-DD`, ambos incluidos. */
  pagoDesde?: string | null;
  pagoHasta?: string | null;
}

/** `GET /factura-eliminacion`. `search` busca en el motivo y el periodo. */
export type EliminadasQuery = Pick<ListQuery, 'page' | 'limit' | 'search'>;

export interface FacturaEliminada {
  id: number;
  /** `null` en las eliminadas antes de guardar este dato. */
  facturaId: number | null;
  clienteId: number;
  /** `null` si el cliente ya no existe. */
  cliente: Referencia | null;
  /** `YYYYMM`. */
  periodo: string;
  montoPago: number;
  fechaPagoEsperada: string;
  fechaEliminacion: string;
  motivo: string | null;
  usuario: { id: number; nombre: string; rol: string } | null;
}

export interface Usuario {
  id: number;
  nombre: string;
  rol: string;
}

export interface Pago {
  id: number;
  montoPagado: number;
  /** Los antiguos pueden traer métodos que ya no se ofrecen. */
  metodoPago: string;
  numeroBoleta: string | null;
  fechaPago: string;
  creadoEn: string;
  cobrador: Usuario | null;
}

/** `GET /facturacion/get-facturacion-with-payments/:id`. */
export interface FacturaDetalle {
  id: number;
  estadoFacturaInternet: EstadoFactura;
  /** `YYYYMM`. */
  periodo: string;
  montoPago: number;
  saldoPendiente: number;
  detalleFactura: string | null;
  creadoEn: string;
  fechaPagoEsperada: string | null;
  fechaPagada: string | null;
  creador: Usuario | null;
  clienteId: number;
  cliente: {
    id: number;
    nombre: string;
    apellidos: string | null;
    telefono: string | null;
    direccion: string | null;
    dpi: string | null;
    estadoCliente: string;
    servicioInternet: { id: number; nombre: string; velocidad: string | null; precio: number } | null;
    facturacionZona: Referencia | null;
  };
  pagos: Pago[];
  recordatorios: { id: number; fechaEnvio: string; medioEnvio: string }[];
  /** Otras facturas del cliente con deuda. */
  facturasPendientes: {
    id: number;
    estadoFacturaInternet: EstadoFactura;
    montoPago: number;
    saldoPendiente: number;
    fechaPagoEsperada: string | null;
  }[];
}

/** `GET /facturacion/get-factura-to-edit/:id`. */
export interface FacturaEdicion {
  id: number;
  estadoFacturaInternet: EstadoFactura;
  montoPago: number;
  saldoPendiente: number;
  totalPagado: number;
  detalleFactura: string | null;
  fechaPagoEsperada: string | null;
  cliente: { id: number; nombre: string; apellidos: string | null };
}

/** `PATCH /facturacion/update-factura/:id`: lo que no va, no cambia. */
export interface FacturaCambios {
  montoPago?: number;
  detalleFactura?: string;
  /** ISO 8601. */
  fechaPagoEsperada?: string;
  /** `true` anula (solo sin pagos); `false` reactiva. */
  anulada?: boolean;
}

/** `POST /facturacion/create-new-payment`. */
export interface PagoNuevo extends PagoBase {
  /** ISO 8601 con hora; sin enviarla es ahora. */
  fechaPago?: string;
}

/** `GET /facturacion/factura-to-pdf/:id`. */
export interface FacturaImpresion {
  id: number;
  estadoFacturaInternet: EstadoFactura;
  /** `YYYYMM`. */
  periodo: string;
  montoPago: number;
  saldoPendiente: number;
  detalleFactura: string | null;
  creadoEn: string;
  fechaPagoEsperada: string | null;
  cliente: { id: number; nombre: string; apellidos: string | null; dpi: string | null };
  empresa: {
    nombre: string;
    direccion: string | null;
    correo: string | null;
    pbx: string | null;
    sitioWeb: string | null;
    telefono: string | null;
    nit: string | null;
  };
  pagos: Omit<Pago, 'cobrador'>[];
}
