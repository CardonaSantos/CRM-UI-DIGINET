import type { AppKeyValueItem, AppStatItem, AppTimelineItem, AppTone } from '@nova/app';
import { formatDateTime } from '@nova/app';
import type { ConteoRenglones, LoteCorte, LoteCorteDetalle, RenglonCorte, TipoEventoLote } from '../data-access/lotes.models';

export function cuentas({ porEstado: e }: ConteoRenglones) {
  return {
    porCortar: e.PENDIENTE + e.EN_PROCESO,
    cortados: e.SUSPENDIDO,
    problemas: e.FALLIDO + e.BLOQUEADO_ROUTER + e.SIN_CUENTA_PPPOE,
  };
}

/** Lo mismo que admite el servidor en cada estado. */
export const sePuedeAprobar = (l: LoteCorte) => l.estado === 'PENDIENTE_APROBACION';
export const sePuedeCancelarLote = (l: LoteCorte) => ['PENDIENTE_APROBACION', 'APROBADO', 'COMPLETADO_CON_PENDIENTES'].includes(l.estado);
const fallo = (r: RenglonCorte) => r.estado === 'FALLIDO' || r.estado === 'BLOQUEADO_ROUTER';
export const sePuedeExcluir = (l: LoteCorte, r: RenglonCorte) => l.estado !== 'CANCELADO' && (r.estado === 'PENDIENTE' || fallo(r));
export const sePuedeReintentar = (l: LoteCorte, r: RenglonCorte) => ['APROBADO', 'EN_EJECUCION', 'COMPLETADO_CON_PENDIENTES'].includes(l.estado) && fallo(r);

export function cifrasLote(l: LoteCorte): AppStatItem[] {
  const c = cuentas(l.renglones);
  return [
    { label: l.modo === 'SIMULACION' ? 'Clientes en la lista' : 'Por cortar', value: l.modo === 'SIMULACION' ? l.renglones.total : c.porCortar },
    { label: 'Cortados', value: c.cortados },
    { label: 'Con problema', value: c.problemas, tone: c.problemas ? 'danger' : undefined },
    { label: 'Monto vencido', value: l.renglones.montoVencido, format: 'money' },
  ];
}

export function datosLote(l: LoteCorteDetalle): AppKeyValueItem[] {
  const datos: AppKeyValueItem[] = [
    { label: 'Zona de facturación', value: l.zona.nombre },
    { label: 'Jornada', value: l.fechaOperativa, kind: 'date' },
    { label: 'Armado', value: l.creadoEn, kind: 'datetime' },
    { label: 'Armado por', value: l.creadoPor?.nombre ?? (l.origen === 'CRON' ? 'La jornada automática' : null) },
  ];
  if (l.aprobadoEn) datos.push({ label: 'Aprobado', value: `${formatDateTime(l.aprobadoEn)} · ${l.aprobadoPor?.nombre ?? 'zona automática'}`, wide: true });
  if (l.ejecucionIniciadaEn) datos.push({ label: 'Empezó el corte', value: l.ejecucionIniciadaEn, kind: 'datetime' });
  if (l.ejecucionTerminadaEn) datos.push({ label: 'Terminó el corte', value: l.ejecucionTerminadaEn, kind: 'datetime' });
  if (l.canceladoEn) {
    datos.push(
      { label: 'Cancelado', value: `${formatDateTime(l.canceladoEn)} · ${l.canceladoPor?.nombre ?? 'el sistema'}`, wide: true },
      { label: 'Motivo', value: l.motivoCancelacion, wide: true },
    );
  }
  return datos;
}

const EVENTO: Record<TipoEventoLote, { title: string; tone: AppTone }> = {
  CREADO: { title: 'Se armó el lote', tone: 'neutral' },
  APROBADO: { title: 'Se aprobó el corte', tone: 'info' },
  CANCELADO: { title: 'Se canceló el lote', tone: 'neutral' },
  EJECUCION_INICIADA: { title: 'Empezó el corte', tone: 'info' },
  EJECUCION_TERMINADA: { title: 'Terminó el corte', tone: 'success' },
  RENGLON_EXCLUIDO: { title: 'Cliente excluido', tone: 'warning' },
  RENGLON_REINTENTADO: { title: 'Se pidió reintentar', tone: 'warning' },
};

/** La bitácora, de lo más nuevo a lo más antiguo, con el cliente y quién lo hizo. */
export function bitacora(l: LoteCorteDetalle): AppTimelineItem[] {
  return [...l.eventos].reverse().map((e) => {
    const cliente = l.detalleRenglones.find((r) => r.id === e.renglonCorteId)?.cliente.nombre;
    const motivo = e.detalle?.['motivo'];
    return {
      title: EVENTO[e.tipo].title,
      tone: EVENTO[e.tipo].tone,
      date: e.creadoEn,
      description: [cliente, e.usuario?.nombre ?? 'El sistema', typeof motivo === 'string' ? motivo : null].filter(Boolean).join(' · '),
    };
  });
}
