import { appColumns, statusColumn } from '@nova/app';
import { ESTADO_PPPOE } from '@nova/core/catalogs';
import type { CuentaFila } from '../data-access/cuentas.models';
import { nombreDe, operacionTexto, planDe } from './cuenta-datos';

export function cuentaColumns() {
  const col = appColumns<CuentaFila>();
  return [
    col.accessor((c) => nombreDe(c.cliente), { id: 'cliente', header: 'Cliente', meta: { priority: 1 } }),
    statusColumn<CuentaFila>('estado', 'Estado', (c) => c.estadoCuenta, ESTADO_PPPOE, { priority: 1, sortable: false }),
    col.accessor('usuario', { header: 'Usuario PPPoE', meta: { priority: 2 } }),
    col.accessor((c) => planDe(c.servicioInternet) ?? '—', { id: 'plan', header: 'Plan', meta: { priority: 2 } }),
    col.accessor((c) => c.router.nombre, { id: 'router', header: 'Router', meta: { priority: 2 } }),
    col.accessor((c) => (c.ultimaOperacion ? operacionTexto(c.ultimaOperacion) : '—'), { id: 'operacion', header: 'Última operación', meta: { priority: 3 } }),
  ];
}
