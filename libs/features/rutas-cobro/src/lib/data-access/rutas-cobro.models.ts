import type { AppStatusStyle } from '@nova/app';
import type { EstadoCliente, EstadoCobranza } from '@nova/core/catalogs';
import type { EstadoFactura, PagoBase } from '@nova/core/facturacion';
import type { ListQuery, Paginated, Referencia } from '@nova/shared/models';

export const ESTADOS_RUTA = ['ACTIVO', 'ASIGNADA', 'EN_CURSO', 'CERRADO', 'CANCELADO'] as const;
export type EstadoRuta = (typeof ESTADOS_RUTA)[number];

export const ESTADO_RUTA: Record<EstadoRuta, AppStatusStyle> = {
  ACTIVO: { label: 'Activa', tone: 'success' },
  ASIGNADA: { label: 'Asignada', tone: 'info' },
  EN_CURSO: { label: 'En curso', tone: 'info' },
  CERRADO: { label: 'Cerrada', tone: 'neutral' },
  CANCELADO: { label: 'Cancelada', tone: 'neutral' },
};

/** Los estados en que se cobra, como los define el servidor. */
export const ESTADOS_ABIERTA: readonly EstadoRuta[] = ['ACTIVO', 'ASIGNADA', 'EN_CURSO'];
export const ESTADOS_CERRADA: readonly EstadoRuta[] = ['CERRADO', 'CANCELADO'];
export const estaAbierta = (estado: EstadoRuta) => ESTADOS_ABIERTA.includes(estado);

export interface CobradorRuta {
  id: number;
  nombre: string;
  rol: string;
  avatarUrl: string | null;
}

export interface TotalesRuta {
  clientes: number;
  clientesCobrados: number;
  facturasPendientes: number;
  porCobrar: number;
  cobrado: number;
}

export interface Ruta {
  id: number;
  nombre: string;
  estado: EstadoRuta;
  observaciones: string | null;
  cobrador: CobradorRuta | null;
  creadoEn: string;
  actualizadoEn: string;
  totales: TotalesRuta;
}

export interface ClienteDeRuta {
  id: number;
  nombreCompleto: string;
  telefono: string | null;
  direccion: string | null;
  estadoCliente: string;
  zonaFacturacion: { id: number; nombre: string } | null;
  ubicacion: { latitud: number; longitud: number } | null;
  saldoPendiente: number;
  facturasPendientes: number;
  cobradoEnRuta: number;
}

export interface RutaDetalle extends Ruta {
  clientes: ClienteDeRuta[];
}

export interface RutasQuery extends ListQuery {
  estados?: readonly EstadoRuta[];
  cobradorId?: number | null;
}

export type RutasContadoresQuery = Pick<RutasQuery, 'search' | 'cobradorId'>;

export interface RutasContadores {
  abiertas: number;
  cerradas: number;
  todas: number;
}

export type RutasPagina = Paginated<Ruta>;

export interface PagoDeRuta {
  id: number;
  facturaId: number;
  periodo: string;
  cliente: { id: number; nombreCompleto: string };
  montoPagado: number;
  metodoPago: string;
  numeroBoleta: string | null;
  fechaPago: string;
  cobrador: { id: number; nombre: string } | null;
}

export interface PagosDeRuta {
  pagos: PagoDeRuta[];
  resumen: { cantidad: number; total: number; porMetodo: { metodoPago: string; cantidad: number; total: number }[] };
}

export interface PagosDeRutaQuery {
  desde?: string | null;
  hasta?: string | null;
}

/** Un cliente tal como lo ofrece el servidor para armar una ruta. */
export interface ClienteParaRuta {
  id: number;
  nombre: string;
  apellidos: string | null;
  telefono: string | null;
  direccion: string | null;
  estadoCliente: EstadoCliente;
  estadoCobranza: EstadoCobranza;
  saldoPendiente: number;
  facturacionZona: Referencia | null;
  sector: Referencia | null;
  municipio: Referencia | null;
  facturasPendientes: number;
}

/** `sortBy`: `nombre` o `saldo`. */
export interface ClientesParaRutaQuery extends ListQuery {
  zonaIds?: number[];
  sectorIds?: number[];
  estado?: EstadoCliente | null;
  estadoCobranza?: EstadoCobranza | null;
}

export interface RutaBody {
  nombre: string;
  cobradorId?: number | null;
  observaciones?: string | null;
  clienteIds: number[];
}

/** En la edición solo viaja lo cambiado; `null` quita el dato y `clienteIds` reemplaza la lista. */
export type RutaCambios = Partial<RutaBody>;

export interface RutaGuardada {
  id: number;
  nombre: string;
}

/** La ruta ya no está: no queda nada que editar. */
export const RUTA_DESAPARECIDA: readonly string[] = ['RUTA_COBRO_NO_ENCONTRADA', 'RUTA_COBRO_ELIMINADA'];

/** `GET /ruta-cobro/rutas-cobros-asignadas`: las abiertas de quien pregunta. */
export interface RutasAsignadas {
  rutas: Ruta[];
  totales: { rutas: number; clientes: number };
}

export interface FacturaPorCobrar {
  id: number;
  /** `YYYYMM`. */
  periodo: string;
  montoPago: number;
  saldoPendiente: number;
  estadoFacturaInternet: EstadoFactura;
  detalleFactura: string | null;
  creadoEn: string;
  fechaPagoEsperada: string | null;
}

/** Un cliente con lo que hace falta en la calle; las facturas llegan de la más vieja a la más nueva. */
export interface ClienteEnCobro extends Pick<ClienteDeRuta, 'id' | 'nombreCompleto' | 'telefono' | 'direccion' | 'ubicacion' | 'saldoPendiente' | 'cobradoEnRuta'> {
  contactoReferencia: { nombre: string | null; telefono: string | null };
  ultimoPago: string | null;
  imagenes: { id: number; url: string; titulo: string | null; descripcion: string | null }[];
  facturas: FacturaPorCobrar[];
}

export interface RutaEnCobro extends Ruta {
  clientes: ClienteEnCobro[];
}

/** El cobro en calle: quién cobra y la fecha los pone el servidor. */
export interface CobroDeRuta extends PagoBase {
  rutaId: number;
}

export interface CobroRegistrado {
  pagoId: number;
  facturaId: number;
  estadoFacturaInternet: EstadoFactura;
  /** De la factura cobrada. */
  saldoPendiente: number;
}

/** Con estos ya no se puede seguir en el formulario de cobro. */
export const COBRO_IMPOSIBLE: readonly string[] = [...RUTA_DESAPARECIDA, 'RUTA_COBRO_CERRADA', 'RUTA_COBRO_CLIENTE_AJENO', 'FACTURACION_RUTA_NO_ENCONTRADA'];
