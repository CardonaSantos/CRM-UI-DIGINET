import {
  type AppSegmentOption,
  type AppStatItem,
  formatNumber,
} from '@nova/app';
import {
  type Campania,
  type Envio,
  type EstadoEnvio,
  MOTIVO_ENVIO,
} from '../data-access/campanas.models';

const destinos = (n: number) =>
  `${formatNumber(n)} ${n === 1 ? 'destino' : 'destinos'}`;

/** Partes excluyentes del total, para la barra de avance. */
export function cifrasCampania({ totales: t }: Campania): AppStatItem[] {
  return [
    { label: 'Enviados', value: t.enviados, barTone: 'success' },
    { label: 'Pendientes', value: t.pendientes, barTone: 'info' },
    {
      label: 'Fallidos',
      value: t.fallidos,
      barTone: 'danger',
      tone: t.fallidos ? 'danger' : undefined,
    },
    { label: 'Sin confirmar', value: t.sinConfirmar, barTone: 'warning' },
    { label: 'Omitidos', value: t.omitidos, barTone: 'neutral' },
  ];
}

export const tituloAvance = (c: Campania) => destinos(c.totales.total);

export function avisoCampania(c: Campania): string | null {
  const faltan = destinos(c.totales.pendientes);
  if (c.estado === 'EN_CURSO') {
    return `Quedan ${faltan} por enviar. Esta página se actualiza sola y el envío sigue aunque salgas.`;
  }
  if (c.estado === 'INTERRUMPIDA') {
    return `Quedaron ${faltan} sin enviar: WhatsApp no respondió o el servidor se reinició. Reanudar envía solo lo pendiente.`;
  }
  return null;
}

/** Los filtros de la lista de destinos. */
export const ENVIOS_EN_URL = [
  'ENVIADO',
  'PENDIENTE',
  'FALLIDO',
  'SIN_CONFIRMAR',
  'OMITIDO',
] as const satisfies readonly EstadoEnvio[];

export type VistaEnvios = (typeof ENVIOS_EN_URL)[number] | 'todos';

const NOMBRES: Record<(typeof ENVIOS_EN_URL)[number], string> = {
  ENVIADO: 'Enviados',
  PENDIENTE: 'Pendientes',
  FALLIDO: 'Fallidos',
  SIN_CONFIRMAR: 'Sin confirmar',
  OMITIDO: 'Omitidos',
};

export function vistasEnvios(c: Campania): AppSegmentOption<VistaEnvios>[] {
  const t = c.totales;
  const cuantos = {
    ENVIADO: t.enviados,
    PENDIENTE: t.pendientes,
    FALLIDO: t.fallidos,
    SIN_CONFIRMAR: t.sinConfirmar,
    OMITIDO: t.omitidos,
  };
  return [
    { value: 'todos', label: 'Todos', badge: t.total },
    ...ENVIOS_EN_URL.map((value) => ({
      value,
      label: NOMBRES[value],
      badge: cuantos[value],
    })),
  ];
}

/** Por qué no salió; con lo que haya dicho WhatsApp. */
export function motivoEnvio(e: Envio): string {
  if (!e.motivo) return '—';
  const motivo = MOTIVO_ENVIO[e.motivo] ?? e.motivo;
  return e.detalle ? `${motivo}: ${e.detalle}` : motivo;
}
