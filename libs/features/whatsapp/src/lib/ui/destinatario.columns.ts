import { appColumns, numberColumn, statusColumn } from '@nova/app';
import { ESTADO_CLIENTE, ESTADO_COBRANZA } from '@nova/core/catalogs';
import type { Destinatario } from '../data-access/campanas.models';
import { nombreDestinatario } from './campana-datos';

const col = appColumns<Destinatario>();
export const DESTINATARIO_COLUMNAS = [
  col.accessor((d) => nombreDestinatario(d), {
    id: 'cliente',
    header: 'Cliente',
    meta: { priority: 1 },
  }),
  statusColumn<Destinatario>(
    'estado',
    'Estado',
    (d) => d.estadoCliente,
    ESTADO_CLIENTE,
  ),
  statusColumn<Destinatario>(
    'cobranza',
    'Cobranza',
    (d) => d.estadoCobranza,
    ESTADO_COBRANZA,
  ),
  numberColumn<Destinatario>(
    'facturas',
    'Pendientes',
    (d) => d.facturasPendientes,
    {
      priority: 3,
    },
  ),
];
