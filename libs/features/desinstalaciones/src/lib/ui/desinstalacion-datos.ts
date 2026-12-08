import { type AppKeyValueItem, type AppSegmentOption, type AppStatusStyle, formatDateTime } from '@nova/app';
import { ESTADO_OPERACION, TIPO_OPERACION } from '@nova/core/operaciones';
import type { ContextoDesinstalacion } from '../data-access/alta.models';
import {
  type Autorizacion,
  type Desinstalacion,
  type DesinstalacionDetalle,
  type DesinstalacionesContadores,
  ESTADOS_DESINSTALACION,
  ESTADO_DESINSTALACION,
  type EstadoDesinstalacion,
  MOTIVO_DESINSTALACION,
  TIPO_DESINSTALACION,
} from '../data-access/desinstalaciones.models';

export type VistaDesinstalaciones = 'todas' | EstadoDesinstalacion;

export function vistas(contadores: DesinstalacionesContadores | undefined): AppSegmentOption<VistaDesinstalaciones>[] {
  return [
    { value: 'todas', label: 'Todas', badge: contadores?.total },
    ...ESTADOS_DESINSTALACION.map((estado) => ({ value: estado, label: ESTADO_DESINSTALACION[estado].label ?? estado, badge: contadores?.porEstado[estado] })),
  ];
}

/** Sin plan, el servidor no deja registrar el retiro. */
export function accesosRetirables(contexto: ContextoDesinstalacion | undefined): { value: number; label: string }[] {
  return (contexto?.accesos ?? []).flatMap((a) => {
    if (a.servicioInternetId === null) return [];
    const partes = [a.servicioInternet?.nombre, a.servicioInternet?.velocidad, a.tecnologia.replace('_', ' '), a.cuentaPppoe?.usuario];
    return [{ value: a.id, label: partes.filter(Boolean).join(' · ') }];
  });
}

export function sePuedeEditar({ acciones }: DesinstalacionDetalle): boolean {
  return acciones.editar.habilitada || acciones.editarCostos.habilitada || acciones.gestionarTecnicos.habilitada;
}

export function datosAgenda(d: Desinstalacion): AppKeyValueItem[] {
  const fechas: [string, string | null][] = [
    ['Programada para', d.fechaProgramada],
    ['Inició', d.fechaInicio],
    ['Terminó', d.fechaFinalizacion],
    ['Cancelada', d.fechaCancelacion],
  ];
  return [
    ...fechas.filter(([label, value]) => value || label === 'Programada para').map(([label, value]): AppKeyValueItem => ({ label, value, kind: 'datetime' })),
    { label: 'Registrada por', value: d.creadoPor?.nombre },
    ...(d.ejecutadoPor ? [{ label: 'Ejecutada por', value: d.ejecutadoPor.nombre }] : []),
  ];
}

export function equipoDe(d: Desinstalacion): string {
  if (!d.requiereRetiroEquipo) return 'No hay equipo que retirar';
  if (d.estado !== 'COMPLETADA') return 'Pendiente de retirar';
  return d.equipoRecuperado ? 'Recuperado' : 'No se recuperó';
}

export function datosTrabajo(d: Desinstalacion): AppKeyValueItem[] {
  const textos: [string, string | null][] = [
    ['Dirección del servicio', d.direccionServicio],
    ['Referencia', d.referenciaUbicacion],
    ['Observaciones', d.observaciones],
    ['Resultado', d.resultado],
  ];
  return [
    { label: 'Tipo', value: TIPO_DESINSTALACION[d.tipo] },
    { label: 'Motivo', value: d.motivo ? MOTIVO_DESINSTALACION[d.motivo] : null },
    { label: 'Equipo', value: equipoDe(d) },
    ...textos.filter(([, value]) => value).map(([label, value]) => ({ label, value, wide: true })),
  ];
}

export function datosServicio(d: Desinstalacion): AppKeyValueItem[] {
  const plan = d.servicioInternet;
  const acceso = d.accesoInternet;
  const cuenta = acceso?.cuentaPppoe;
  const legible = (valor: string) => valor.toLowerCase().replaceAll('_', ' ');
  return [
    { label: 'Plan', value: plan ? [plan.nombre, plan.velocidad].filter(Boolean).join(' · ') : null },
    { label: 'Precio del plan', value: plan?.precio, kind: 'money' },
    { label: 'Conexión', value: acceso ? `${acceso.tecnologia.replace('_', ' ')} · ${acceso.metodoAutenticacion} · ${legible(acceso.estado)}` : null },
    ...(cuenta ? [{ label: 'Cuenta PPPoE', value: `${cuenta.usuario} · ${legible(cuenta.estado)}` }] : []),
    ...(cuenta?.ultimoError ? [{ label: 'Último error del router', value: cuenta.ultimoError, wide: true }] : []),
  ];
}

export function datosCostos({ costos: c }: Desinstalacion): AppKeyValueItem[] {
  return [
    { label: 'Desinstalación', value: c.costoDesinstalacion, kind: 'money' },
    { label: 'Transporte', value: c.costoTransporte, kind: 'money' },
    { label: 'Mano de obra', value: c.costoManoObra, kind: 'money' },
    { label: 'Otros', value: c.costoOtros, kind: 'money' },
    { label: 'Costo total', value: c.costoDesinstalacion + c.costoTransporte + c.costoManoObra + c.costoOtros, kind: 'money' },
    ...(c.saldoClienteAlMomento ? [{ label: 'Saldo del cliente al registrarla', value: c.saldoClienteAlMomento, kind: 'money' } as AppKeyValueItem] : []),
  ];
}

/** Cada autorización completa: quién la pidió, quién respondió y sus comentarios. */
export function datosAutorizacion(a: Autorizacion): AppKeyValueItem[] {
  return [
    { label: 'Pedida por', value: a.solicitadoPor?.nombre },
    { label: 'Pedida el', value: a.fechaSolicitud, kind: 'datetime' },
    ...(a.motivoSolicitud ? [{ label: 'Motivo de la solicitud', value: a.motivoSolicitud, wide: true }] : []),
    ...(a.fechaRespuesta
      ? [
          { label: 'Respondida por', value: a.autorizadoPor?.nombre },
          { label: 'Respondida el', value: a.fechaRespuesta, kind: 'datetime' } as AppKeyValueItem,
        ]
      : []),
    ...(a.comentarioAutorizador ? [{ label: 'Comentario', value: a.comentarioAutorizador, wide: true }] : []),
  ];
}

export interface Movimiento {
  id: string;
  titulo: string;
  quien: string;
  estado: AppStatusStyle | null;
  error: string | null;
}

/** Operaciones contra el router y hechos sueltos de la cuenta, de lo más nuevo a lo más viejo. */
export function historialPppoe(d: DesinstalacionDetalle): Movimiento[] {
  const quien = (nombre: string | undefined, fecha: string) => `${nombre ?? 'El sistema'} · ${formatDateTime(fecha)}`;
  const operaciones = d.operacionesPppoe.map((o) => ({
    fecha: o.creadoEn,
    movimiento: { id: `o${o.id}`, titulo: TIPO_OPERACION[o.tipo], quien: quien(o.iniciadoPor?.nombre, o.creadoEn), estado: ESTADO_OPERACION[o.estado], error: o.errorMensaje },
  }));
  const hechos = d.auditoriasPppoe
    .filter((a) => a.operacionId === null)
    .map((a) => ({ fecha: a.creadoEn, movimiento: { id: `a${a.id}`, titulo: a.descripcion, quien: quien(a.operador?.nombre, a.creadoEn), estado: null, error: null } }));
  return [...operaciones, ...hechos].sort((a, b) => b.fecha.localeCompare(a.fecha)).map((r) => r.movimiento);
}
