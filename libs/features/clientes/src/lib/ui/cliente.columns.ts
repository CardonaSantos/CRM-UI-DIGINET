import { ESTADO_PPPOE } from '@nova/core/catalogs';
import { type AppMenuItem, actionsColumn, appColumns, dateColumn, moneyColumn, numberColumn, statusColumn } from '@nova/app';
import {
  CLASIFICACION_CREDITO,
  type Cliente,
  ESTADO_CLIENTE,
  ESTADO_COBRANZA,
  MODO_CORTE,
} from '../data-access/clientes.models';

const SI = { SI: { label: 'Excluido', tone: 'warning' as const } };

/**
 * Todo lo que un ISP mira de un cliente. Las primeras ocho columnas salen por defecto;
 * el resto está en «Columnas» (`hidden`) y lo que cada usuario elige se recuerda en su navegador.
 * El servidor no ordena por columna: ninguna lo permite.
 */
export function clienteColumns(acciones: (cliente: Cliente) => readonly AppMenuItem[]) {
  const col = appColumns<Cliente>();
  const texto = (id: string, header: string, valor: (c: Cliente) => string | null, o: { hidden?: boolean; priority?: 1 | 2 | 3 } = {}) =>
    col.accessor(valor, {
      id,
      header,
      enableSorting: false,
      meta: { priority: o.priority ?? 2, hiddenByDefault: o.hidden },
    });
  const sin = { sortable: false };

  return [
    texto('id', 'ID', (c) => String(c.id), { hidden: true, priority: 3 }),
    texto('nombre', 'Cliente', (c) => c.nombreCompleto, { priority: 1 }),
    texto('telefono', 'Teléfono', (c) => c.telefono),
    texto('zona', 'Zona', (c) => c.facturacionZona?.nombre ?? null, {
      priority: 3,
    }),
    texto('plan', 'Plan', (c) => c.servicioInternet?.nombre ?? null),
    texto('ip', 'IP', (c) => c.direccionIp, { priority: 3 }),
    statusColumn<Cliente>('estado', 'Estado', (c) => c.estadoCliente, ESTADO_CLIENTE, sin),
    statusColumn<Cliente>('cobranza', 'Cobranza', (c) => c.estadoCobranza, ESTADO_COBRANZA, sin),
    moneyColumn<Cliente>('saldo', 'Saldo', (c) => c.saldoPendiente, sin),

    numberColumn<Cliente>('facturasPendientes', 'Facturas pendientes', (c) => c.facturasPendientes, { ...sin, hidden: true, priority: 3 }),
    moneyColumn<Cliente>('precioPlan', 'Precio del plan', (c) => c.servicioInternet?.precio, { ...sin, hidden: true, priority: 3 }),
    texto('velocidad', 'Velocidad', (c) => c.servicioInternet?.velocidad ?? null, { hidden: true, priority: 3 }),
    numberColumn<Cliente>('diaPago', 'Día de pago', (c) => c.facturacionZona?.diaPago, { ...sin, hidden: true, priority: 3 }),
    numberColumn<Cliente>('diaFactura', 'Día de factura', (c) => c.facturacionZona?.diaGeneracionFactura, {
      ...sin,
      hidden: true,
      priority: 3,
    }),
    numberColumn<Cliente>('diaCorte', 'Día de corte', (c) => c.facturacionZona?.diaCorte, { ...sin, hidden: true, priority: 3 }),
    statusColumn<Cliente>('modoCorte', 'Corte de la zona', (c) => c.facturacionZona?.corte.modo, MODO_CORTE, {
      ...sin,
      hidden: true,
      priority: 3,
    }),
    statusColumn<Cliente>('excluido', 'Excluido del corte', (c) => (c.excluidoDelCorte ? 'SI' : null), SI, {
      ...sin,
      hidden: true,
      priority: 3,
    }),
    texto('pppoe', 'Cuenta PPPoE', (c) => c.cuentaPppoe?.usuario ?? null, {
      hidden: true,
      priority: 3,
    }),
    statusColumn<Cliente>('estadoPppoe', 'Estado PPPoE', (c) => c.cuentaPppoe?.estado, ESTADO_PPPOE, { ...sin, hidden: true, priority: 3 }),
    texto('router', 'Router', (c) => c.router?.nombre ?? null, {
      hidden: true,
      priority: 3,
    }),
    texto('asesor', 'Asesor', (c) => c.asesor?.nombre ?? null, {
      hidden: true,
      priority: 3,
    }),
    statusColumn<Cliente>('credito', 'Crédito', (c) => c.clasificacionCredito.clasificacion, CLASIFICACION_CREDITO, {
      ...sin,
      hidden: true,
      priority: 3,
    }),
    numberColumn<Cliente>('puntualidad', 'Puntualidad %', (c) => c.clasificacionCredito.puntualidadPct, {
      ...sin,
      hidden: true,
      priority: 3,
    }),
    texto('dpi', 'DPI', (c) => c.dpi, { hidden: true, priority: 3 }),
    texto('direccion', 'Dirección', (c) => c.direccion, {
      hidden: true,
      priority: 3,
    }),
    texto('departamento', 'Departamento', (c) => c.departamento?.nombre ?? null, { hidden: true, priority: 3 }),
    texto('municipio', 'Municipio', (c) => c.municipio?.nombre ?? null, {
      hidden: true,
      priority: 3,
    }),
    texto('sector', 'Sector', (c) => c.sector?.nombre ?? null, {
      hidden: true,
      priority: 3,
    }),
    dateColumn<Cliente>('creadoEn', 'Alta', (c) => c.creadoEn, {
      ...sin,
      hidden: true,
      priority: 3,
    }),
    actionsColumn<Cliente>(acciones),
  ];
}
