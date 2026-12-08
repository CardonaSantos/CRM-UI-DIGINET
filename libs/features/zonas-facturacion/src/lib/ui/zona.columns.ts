import { type AppMenuItem, actionsColumn, appColumns, dateColumn, numberColumn, statusColumn } from '@nova/app';
import { MODO_CORTE, type ZonaFacturacion } from '../data-access/zonas.models';

/** Los ids `nombre`, `diaGeneracionFactura`, `diaPago` y `creadoEn` son los `sortBy` del servidor. */
export function zonaColumns(acciones: (zona: ZonaFacturacion) => readonly AppMenuItem[]) {
  const col = appColumns<ZonaFacturacion>();
  return [
    col.accessor('nombre', { header: 'Zona', meta: { priority: 1 } }),
    numberColumn<ZonaFacturacion>('diaGeneracionFactura', 'Factura el día', (z) => z.diaGeneracionFactura),
    numberColumn<ZonaFacturacion>('diaPago', 'Paga el día', (z) => z.diaPago),
    numberColumn<ZonaFacturacion>('clientes', 'Clientes', (z) => z.clientesCount, {
      sortable: false,
      link: (z) => (z.clientesCount ? { path: '/clientes', queryParams: { zonaId: z.id } } : null),
    }),
    numberColumn<ZonaFacturacion>('facturas', 'Facturas', (z) => z.facturasCount, { sortable: false, priority: 3 }),
    statusColumn<ZonaFacturacion>('corte', 'Corte', (z) => z.corte.modo, MODO_CORTE, { sortable: false }),
    dateColumn<ZonaFacturacion>('creadoEn', 'Creada', (z) => z.creadoEn, { priority: 3 }),
    actionsColumn<ZonaFacturacion>(acciones),
  ];
}
