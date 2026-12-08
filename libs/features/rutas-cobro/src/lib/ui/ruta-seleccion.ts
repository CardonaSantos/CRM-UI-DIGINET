/** Los clientes elegidos para una ruta: sobreviven a cambiar de página, de búsqueda o de filtros. */
import { computed, signal } from '@angular/core';
import type { ClienteDeRuta, ClienteParaRuta } from '../data-access/rutas-cobro.models';

export interface ClienteElegido {
  id: number;
  nombre: string;
  zona: string | null;
  direccion: string | null;
  saldo: number;
  /** Ya se le cobró algo en esta ruta. */
  cobrado: boolean;
}

export const nombreDe = (c: ClienteParaRuta) => [c.nombre, c.apellidos].filter(Boolean).join(' ');

export const elegidoDeBusqueda = (c: ClienteParaRuta): ClienteElegido => ({
  id: c.id,
  nombre: nombreDe(c),
  zona: c.facturacionZona?.nombre ?? null,
  direccion: c.direccion,
  saldo: c.saldoPendiente,
  cobrado: false,
});

export const elegidoDeRuta = (c: ClienteDeRuta): ClienteElegido => ({
  id: c.id,
  nombre: c.nombreCompleto,
  zona: c.zonaFacturacion?.nombre ?? null,
  direccion: c.direccion,
  saldo: c.saldoPendiente,
  cobrado: c.cobradoEnRuta > 0,
});

type Elegidos = ReadonlyMap<number, ClienteElegido>;

export function crearSeleccion() {
  const originales = signal<Elegidos>(new Map());
  const elegidos = signal<Elegidos>(new Map());

  /** El último agregado primero: se ve que entró. */
  const lista = computed(() => [...elegidos().values()].reverse());
  const ids = computed(() => [...elegidos().keys()]);
  /** Suma de lo que deben los elegidos, en centavos para no arrastrar decimales. */
  const deuda = computed(() => lista().reduce((total, c) => total + Math.round(c.saldo * 100), 0) / 100);
  const agregados = computed(() => ids().filter((id) => !originales().has(id)).length);
  const quitados = computed(() => [...originales().keys()].filter((id) => !elegidos().has(id)).length);

  const cambiar = (accion: (copia: Map<number, ClienteElegido>) => void) =>
    elegidos.update((actual) => {
      const copia = new Map(actual);
      accion(copia);
      return copia;
    });

  return {
    lista,
    ids,
    deuda,
    agregados,
    quitados,
    cambiada: computed(() => agregados() > 0 || quitados() > 0),
    esNuevo: (id: number) => originales().size > 0 && !originales().has(id),
    tiene: (id: number) => elegidos().has(id),
    agregar: (clientes: readonly ClienteElegido[]) => cambiar((m) => clientes.forEach((c) => m.has(c.id) || m.set(c.id, c))),
    quitar: (quitar: readonly number[]) => cambiar((m) => quitar.forEach((id) => m.delete(id))),
    vaciar: () => elegidos.set(new Map()),
    /** Vuelve a los clientes con los que se abrió. */
    deshacer: () => elegidos.set(originales()),
    /** Los que ya tiene la ruta que se edita. */
    cargar: (clientes: readonly ClienteElegido[]) => {
      // La ruta llega con los que más deben primero; `lista` los muestra al revés del orden guardado.
      const mapa = new Map([...clientes].reverse().map((c) => [c.id, c]));
      originales.set(mapa);
      elegidos.set(mapa);
    },
  };
}

export type Seleccion = ReturnType<typeof crearSeleccion>;
