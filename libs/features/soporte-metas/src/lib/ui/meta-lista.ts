import { type AppSegmentOption, type UrlList, urlDay, urlEnum, urlId } from '@nova/app';
import { ESTADOS_META, type ContadoresMeta, type EstadoMeta, type MetasQuery, type OrdenMeta } from '../data-access/soporte-metas.models';

/** Filtros de la lista. `estado` es la pestaña: sin él, todas. */
export const metaFiltros = () => ({ estado: urlEnum(ESTADOS_META), tecnicoId: urlId(), desde: urlDay(), hasta: urlDay() });

export type ListaDeMetas = UrlList<ReturnType<typeof metaFiltros>>;

/** Todo menos la pestaña: «Limpiar filtros» no saca al usuario de la que está mirando. */
export const SIN_FILTROS = { tecnicoId: null, desde: null, hasta: null };

const ORDENES: readonly OrdenMeta[] = ['fechaInicio', 'fechaFin', 'tecnico', 'avance'];

/** Lo que se pide al servidor: un `sortBy` inventado en la URL no se envía (respondería 400). */
export function consultaMetas({ estado, sortBy, sortDir, search, ...resto }: ReturnType<ListaDeMetas['query']>): MetasQuery {
  const orden = ORDENES.find((o) => o === sortBy);
  return {
    ...resto,
    estados: estado ? [estado] : undefined,
    search: search || undefined,
    sortBy: orden,
    sortDir: orden ? (sortDir ?? undefined) : undefined,
  };
}

/** Los totales usan los mismos filtros, sin la pestaña ni la página. */
export function consultaContadores({ estados: _e, page: _p, limit: _l, sortBy: _o, sortDir: _d, ...filtros }: MetasQuery): MetasQuery {
  return filtros;
}

export type VistaEstado = EstadoMeta | 'TODAS';

const VISTAS: readonly { value: VistaEstado; label: string; contador: keyof ContadoresMeta; vacio: string }[] = [
  { value: 'TODAS', label: 'Todas', contador: 'todas', vacio: 'Todavía no hay metas' },
  { value: 'EN_CURSO', label: 'En curso', contador: 'enCurso', vacio: 'No hay metas en curso' },
  { value: 'PROGRAMADA', label: 'Programadas', contador: 'programadas', vacio: 'No hay metas programadas' },
  { value: 'CUMPLIDA', label: 'Cumplidas', contador: 'cumplidas', vacio: 'Todavía no hay metas cumplidas' },
  { value: 'NO_CUMPLIDA', label: 'No cumplidas', contador: 'noCumplidas', vacio: 'No hay metas sin cumplir' },
  { value: 'CANCELADA', label: 'Canceladas', contador: 'canceladas', vacio: 'No hay metas canceladas' },
];

export const estadoOpciones = (contadores: ContadoresMeta | undefined): AppSegmentOption<VistaEstado>[] =>
  VISTAS.map(({ value, label, contador }) => ({ value, label, badge: contadores?.[contador] }));

export const estadoVacio = (vista: VistaEstado) => VISTAS.find((v) => v.value === vista)?.vacio ?? 'Todavía no hay metas';
