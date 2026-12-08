import { type AppMenuItem, actionsColumn, appColumns, dateColumn, moneyColumn, numberColumn, statusColumn } from '@nova/app';
import {
  type Credito,
  type Cuota,
  ESTADO_CREDITO,
  ESTADO_CUOTA,
  ESTADO_MORA,
  FRECUENCIA_PAGO,
  type Mora,
  type PagoCredito,
} from '../data-access/creditos.models';

export function creditoColumns() {
  const col = appColumns<Credito>();
  const sin = { sortable: false };
  return [
    col.accessor((c) => c.clienteNombre, { id: 'cliente', header: 'Cliente', enableSorting: false, meta: { priority: 1 } }),
    statusColumn<Credito>('estado', 'Estado', (c) => c.estado, ESTADO_CREDITO, { ...sin, priority: 1 }),
    moneyColumn<Credito>('saldo', 'Saldo pendiente', (c) => c.resumen.saldoPendiente, { ...sin, priority: 2 }),
    moneyColumn<Credito>('mora', 'Mora', (c) => c.resumen.moraPendiente, { ...sin, priority: 2 }),
    col.accessor((c) => `${c.resumen.cuotasPagadas} de ${c.plazoCuotas}`, { id: 'cuotas', header: 'Cuotas pagadas', enableSorting: false, meta: { priority: 2 } }),
    dateColumn<Credito>('proxima', 'Próxima cuota', (c) => c.resumen.proximaCuota?.fechaVenc, { ...sin, priority: 2 }),
    moneyColumn<Credito>('total', 'Total', (c) => c.montoTotal, { ...sin, priority: 3 }),
    col.accessor((c) => FRECUENCIA_PAGO[c.frecuencia], { id: 'frecuencia', header: 'Frecuencia', enableSorting: false, meta: { priority: 3 } }),
    dateColumn<Credito>('inicio', 'Inicio', (c) => c.fechaInicio, { ...sin, priority: 3 }),
    col.accessor((c) => String(c.id), { id: 'id', header: 'N.º', enableSorting: false, meta: { priority: 3, hiddenByDefault: true } }),
  ];
}

export function cuotaColumns(acciones: (c: Cuota) => readonly AppMenuItem[]) {
  const col = appColumns<Cuota>();
  const sin = { sortable: false };
  return [
    col.accessor((c) => `Cuota ${c.numeroCuota}`, { id: 'numero', header: 'Cuota', enableSorting: false, meta: { priority: 1 } }),
    statusColumn<Cuota>('estado', 'Estado', (c) => c.estado, ESTADO_CUOTA, { ...sin, priority: 1 }),
    dateColumn<Cuota>('vence', 'Vence', (c) => c.fechaVenc, { ...sin, priority: 2 }),
    moneyColumn<Cuota>('capital', 'Capital', (c) => c.montoCapital, { ...sin, priority: 3 }),
    moneyColumn<Cuota>('interes', 'Interés', (c) => c.montoInteres, { ...sin, priority: 3 }),
    moneyColumn<Cuota>('total', 'Total', (c) => c.montoTotal, { ...sin, priority: 2 }),
    moneyColumn<Cuota>('pagado', 'Pagado', (c) => c.montoPagado, { ...sin, priority: 2 }),
    col.accessor((c) => c.moras.filter((m) => m.estado === 'PENDIENTE').length || null, { id: 'moras', header: 'Moras pendientes', enableSorting: false, meta: { priority: 3 } }),
    actionsColumn<Cuota>(acciones),
  ];
}

export type MoraFila = Mora & { numeroCuota: number };

export function moraColumns(acciones: (m: MoraFila) => readonly AppMenuItem[]) {
  const col = appColumns<MoraFila>();
  const sin = { sortable: false };
  return [
    col.accessor((m) => `Cuota ${m.numeroCuota}`, { id: 'cuota', header: 'Cuota', enableSorting: false, meta: { priority: 1 } }),
    statusColumn<MoraFila>('estado', 'Estado', (m) => m.estado, ESTADO_MORA, { ...sin, priority: 1 }),
    numberColumn<MoraFila>('dias', 'Días de mora', (m) => m.diasMora, { ...sin, priority: 2 }),
    moneyColumn<MoraFila>('interes', 'Interés', (m) => m.interes, { ...sin, priority: 2 }),
    dateColumn<MoraFila>('calculada', 'Calculada', (m) => m.calculadoEn, { ...sin, priority: 3 }),
    dateColumn<MoraFila>('pagada', 'Pagada', (m) => m.pagadoEn, { ...sin, priority: 3 }),
    actionsColumn<MoraFila>(acciones),
  ];
}

/** Sin `acciones` (quien no administra) la tabla solo se consulta. */
export function pagoColumns(acciones?: (p: PagoCredito) => readonly AppMenuItem[]) {
  const col = appColumns<PagoCredito>();
  const sin = { sortable: false };
  const columnas = [
    dateColumn<PagoCredito>('fecha', 'Fecha', (p) => p.fechaPago, { ...sin, priority: 1 }),
    moneyColumn<PagoCredito>('monto', 'Monto', (p) => p.montoTotal, { ...sin, priority: 1 }),
    col.accessor((p) => p.metodoPago, { id: 'metodo', header: 'Método', enableSorting: false, meta: { priority: 2 } }),
    col.accessor((p) => p.aplicaciones.map((a) => `Cuota ${a.numeroCuota}`).join(', ') || null, { id: 'aplicado', header: 'Aplicado a', enableSorting: false, meta: { priority: 2 } }),
    col.accessor((p) => p.referencia, { id: 'referencia', header: 'Referencia', enableSorting: false, meta: { priority: 3 } }),
    col.accessor((p) => p.registradoPor?.nombre ?? null, { id: 'registro', header: 'Registró', enableSorting: false, meta: { priority: 3 } }),
  ];
  return acciones ? [...columnas, actionsColumn<PagoCredito>(acciones)] : columnas;
}
