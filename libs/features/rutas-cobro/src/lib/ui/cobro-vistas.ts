import type { ClienteEnCobro } from '../data-access/rutas-cobro.models';
import { sinTildes } from './ruta-textos';

export const VISTAS_COBRO = ['faltan', 'cobrados', 'todos'] as const;
export type VistaCobro = (typeof VISTAS_COBRO)[number];

/** Falta quien debe y aún no ha pagado nada en esta ruta. */
const EN_VISTA: Record<VistaCobro, (c: ClienteEnCobro) => boolean> = {
  faltan: (c) => c.saldoPendiente > 0 && !(c.cobradoEnRuta > 0),
  cobrados: (c) => c.cobradoEnRuta > 0,
  todos: () => true,
};

const ETIQUETA: Record<VistaCobro, string> = { faltan: 'Faltan', cobrados: 'Cobrados', todos: 'Todos' };

export const contarVistas = (clientes: readonly ClienteEnCobro[]) =>
  VISTAS_COBRO.map((value) => ({ value, label: ETIQUETA[value], badge: clientes.filter(EN_VISTA[value]).length }));

/** La búsqueda mira toda la ruta: quien ya pagó también se encuentra. El orden es el del servidor. */
export function clientesDe(clientes: readonly ClienteEnCobro[], vista: VistaCobro, search: string): ClienteEnCobro[] {
  const buscado = sinTildes(search.trim());
  if (!buscado) return clientes.filter(EN_VISTA[vista]);
  return clientes.filter((c) => sinTildes([c.nombreCompleto, c.direccion, c.telefono, c.contactoReferencia.telefono].filter(Boolean).join(' ')).includes(buscado));
}
