import { type AppSegmentOption, type UrlListValues, type UrlValues, urlBoolean, urlDay, urlEnum, urlEnums, urlId, urlIds } from '@nova/app';
import {
  BANDEJAS,
  type BandejaTicket,
  type ContadoresTicket,
  FECHAS_TICKET,
  ORDENES_TICKET,
  PRIORIDADES_TICKET,
  type TicketsQuery,
} from '@nova/core/tickets';

/** Filtros de la lista, con los mismos nombres que pide el servidor. */
export const ticketFiltros = () => ({
  bandeja: urlEnum(BANDEJAS, 'ACTIVOS'),
  tecnicoIds: urlIds(),
  sinTecnico: urlBoolean(),
  asignadosAMi: urlBoolean(),
  creadoPorMi: urlBoolean(),
  prioridades: urlEnums(PRIORIDADES_TICKET),
  etiquetaIds: urlIds(),
  sectorIds: urlIds(),
  clienteId: urlId(),
  fechaDe: urlEnum(FECHAS_TICKET),
  desde: urlDay(),
  hasta: urlDay(),
});

/** Valores de los filtros tal como viven en la URL (`null` = sin elegir). */
export type TicketFiltro = Partial<UrlValues<ReturnType<typeof ticketFiltros>>>;

/** Todo menos la bandeja: «Limpiar filtros» no saca al usuario de la que está mirando. */
export const SIN_FILTROS = {
  tecnicoIds: [],
  sinTecnico: null,
  asignadosAMi: null,
  creadoPorMi: null,
  prioridades: [],
  etiquetaIds: [],
  sectorIds: [],
  clienteId: null,
  fechaDe: null,
  desde: null,
  hasta: null,
};

type ConsultaUrl = UrlListValues & { [K in keyof ReturnType<typeof ticketFiltros>]: unknown };

/** Lo que se pide al servidor: un `sortBy` inventado en la URL no se envía (respondería 400). */
export function consultaTickets(valores: ConsultaUrl): TicketsQuery {
  const { sortBy, sortDir, ...resto } = valores;
  const orden = ORDENES_TICKET.find((o) => o === sortBy);
  return { ...(resto as unknown as TicketsQuery), sortBy: orden, sortDir: orden ? (sortDir ?? undefined) : undefined };
}

/** Los contadores usan los mismos filtros, sin la bandeja ni la página. */
export function consultaContadores(consulta: TicketsQuery): TicketsQuery {
  const { bandeja: _b, page: _p, limit: _l, sortBy: _o, sortDir: _d, ...filtros } = consulta;
  return filtros;
}

const BANDEJA: Record<BandejaTicket, { label: string; contador: keyof ContadoresTicket; vacio: string }> = {
  ACTIVOS: { label: 'Activos', contador: 'activos', vacio: 'No hay tickets pendientes' },
  ABIERTOS: { label: 'Abiertos', contador: 'abiertos', vacio: 'No hay tickets sin iniciar' },
  EN_PROCESO: { label: 'En proceso', contador: 'enProceso', vacio: 'No hay tickets en proceso' },
  EN_REVISION: { label: 'En revisión', contador: 'enRevision', vacio: 'No hay tickets por revisar' },
  RESUELTOS: { label: 'Resueltos', contador: 'resueltos', vacio: 'Todavía no hay tickets resueltos' },
  CANCELADOS: { label: 'Cancelados', contador: 'cancelados', vacio: 'No hay tickets cancelados' },
  TODOS: { label: 'Todos', contador: 'todos', vacio: 'Todavía no hay tickets' },
};

export const bandejaOpciones = (contadores: ContadoresTicket | undefined): AppSegmentOption<BandejaTicket>[] =>
  BANDEJAS.map((value) => ({ value, label: BANDEJA[value].label, badge: contadores?.[BANDEJA[value].contador] }));

export const bandejaVacia = (bandeja: BandejaTicket) => BANDEJA[bandeja].vacio;
