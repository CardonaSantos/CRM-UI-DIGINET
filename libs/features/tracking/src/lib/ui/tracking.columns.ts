import {
  appColumns,
  dateColumn,
  formatTime,
  numberColumn,
  statusColumn,
} from '@nova/app';
import {
  ESTADO_SESION,
  type Jornada,
  type PuntoRecorrido,
  type SesionTracking,
} from '../data-access/tracking.models';
import {
  ESTADO_JORNADA,
  diaDe,
  estadoJornada,
  formatMinutos,
  nombreRol,
} from './jornada-datos';

const sin = { sortable: false };

export function jornadaColumns() {
  const col = appColumns<Jornada>();
  return [
    dateColumn<Jornada>('fecha', 'Día', (j) => diaDe(j.fecha), {
      ...sin,
      priority: 1,
    }),
    col.accessor((j) => j.tecnico.nombre, {
      id: 'tecnico',
      header: 'Técnico',
      enableSorting: false,
      meta: { priority: 1 },
    }),
    col.accessor((j) => nombreRol(j.tecnico.rol), {
      id: 'rol',
      header: 'Rol',
      enableSorting: false,
      meta: { priority: 3 },
    }),
    col.accessor((j) => formatTime(j.horaEntrada), {
      id: 'entrada',
      header: 'Entrada',
      enableSorting: false,
      meta: { priority: 2 },
    }),
    col.accessor((j) => (j.horaSalida ? formatTime(j.horaSalida) : '—'), {
      id: 'salida',
      header: 'Salida',
      enableSorting: false,
      meta: { priority: 2 },
    }),
    col.accessor((j) => formatMinutos(j.tracking.minutosTracking), {
      id: 'seguimiento',
      header: 'Con seguimiento',
      enableSorting: false,
      meta: { priority: 2 },
    }),
    numberColumn<Jornada>(
      'sesiones',
      'Sesiones',
      (j) => j.tracking.sesionesTotal,
      {
        ...sin,
        priority: 3,
      },
    ),
    statusColumn<Jornada>(
      'estado',
      'Seguimiento',
      (j) => estadoJornada(j),
      ESTADO_JORNADA,
      { ...sin, priority: 1 },
    ),
  ];
}

export function sesionColumns() {
  const col = appColumns<SesionTracking>();
  return [
    col.accessor((s) => s.id, {
      id: 'sesion',
      header: 'Sesión',
      enableSorting: false,
      meta: { priority: 3 },
    }),
    statusColumn<SesionTracking>(
      'estado',
      'Estado',
      (s) => s.estado,
      ESTADO_SESION,
      {
        ...sin,
        priority: 1,
      },
    ),
    dateColumn<SesionTracking>('inicio', 'Inicio', (s) => s.iniciadoEn, {
      ...sin,
      priority: 1,
      withTime: true,
    }),
    dateColumn<SesionTracking>('fin', 'Fin', (s) => s.finalizadoEn, {
      ...sin,
      priority: 2,
      withTime: true,
    }),
    col.accessor((s) => formatMinutos(s.duracionMinutos), {
      id: 'duracion',
      header: 'Duración',
      enableSorting: false,
      meta: { priority: 2 },
    }),
    numberColumn<SesionTracking>(
      'puntos',
      'Puntos',
      (s) => s.puntosRegistrados,
      {
        ...sin,
        priority: 2,
      },
    ),
    col.accessor(
      (s) =>
        s.bateriaInicial === null && s.bateriaFinal === null
          ? '—'
          : `${s.bateriaInicial ?? '—'}% → ${s.bateriaFinal ?? '—'}%`,
      {
        id: 'bateria',
        header: 'Batería',
        enableSorting: false,
        meta: { priority: 3 },
      },
    ),
  ];
}

export function puntoColumns() {
  const col = appColumns<PuntoRecorrido>();
  return [
    dateColumn<PuntoRecorrido>(
      'hora',
      'Hora',
      (p) => p.capturadoEn ?? p.recibidoEn,
      {
        ...sin,
        priority: 1,
        withTime: true,
      },
    ),
    col.accessor((p) => `${p.latitud.toFixed(5)}, ${p.longitud.toFixed(5)}`, {
      id: 'ubicacion',
      header: 'Ubicación',
      enableSorting: false,
      meta: { priority: 1 },
    }),
    numberColumn<PuntoRecorrido>(
      'precision',
      'Precisión (m)',
      (p) => p.precision,
      {
        ...sin,
        priority: 2,
      },
    ),
    numberColumn<PuntoRecorrido>('bateria', 'Batería (%)', (p) => p.bateria, {
      ...sin,
      priority: 2,
    }),
  ];
}
