import { appColumns, dateColumn, numberColumn, statusColumn } from '@nova/app';
import {
  type Campania,
  ESTADO_CAMPANIA,
  ESTADO_ENVIO,
  type Envio,
} from '../data-access/campanas.models';
import { motivoEnvio } from './campana-estado';

const sin = { sortable: false };

export function campanaColumns() {
  const col = appColumns<Campania>();
  return [
    col.accessor((c) => c.plantilla, {
      id: 'plantilla',
      header: 'Plantilla',
      enableSorting: false,
      meta: { priority: 1 },
    }),
    dateColumn<Campania>('creadaEn', 'Enviada', (c) => c.creadaEn, {
      ...sin,
      priority: 1,
      withTime: true,
    }),
    statusColumn<Campania>(
      'estado',
      'Estado',
      (c) => c.estado,
      ESTADO_CAMPANIA,
      {
        ...sin,
        priority: 1,
      },
    ),
    numberColumn<Campania>('total', 'Destinos', (c) => c.totales.total, {
      ...sin,
      priority: 2,
    }),
    numberColumn<Campania>('enviados', 'Enviados', (c) => c.totales.enviados, {
      ...sin,
      priority: 2,
    }),
    numberColumn<Campania>(
      'problemas',
      'Con problema',
      (c) => c.totales.fallidos + c.totales.sinConfirmar,
      { ...sin, priority: 2 },
    ),
    col.accessor((c) => c.creadaPor?.nombre ?? '—', {
      id: 'creadaPor',
      header: 'Por',
      enableSorting: false,
      meta: { priority: 3 },
    }),
  ];
}

export function envioColumns() {
  const col = appColumns<Envio>();
  return [
    col.accessor((e) => e.cliente, {
      id: 'cliente',
      header: 'Cliente',
      enableSorting: false,
      meta: { priority: 1 },
    }),
    col.accessor((e) => e.telefono ?? '—', {
      id: 'telefono',
      header: 'Teléfono',
      enableSorting: false,
      meta: { priority: 2 },
    }),
    statusColumn<Envio>('estado', 'Estado', (e) => e.estado, ESTADO_ENVIO, {
      ...sin,
      priority: 1,
    }),
    col.accessor(motivoEnvio, {
      id: 'motivo',
      header: 'Motivo',
      enableSorting: false,
      meta: { priority: 2 },
    }),
    dateColumn<Envio>('intentadoEn', 'Intento', (e) => e.intentadoEn, {
      ...sin,
      priority: 3,
      withTime: true,
    }),
  ];
}
