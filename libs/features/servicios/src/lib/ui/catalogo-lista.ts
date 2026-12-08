import { computed, inject } from '@angular/core';
import { type AppMenuItem, AppConfirm, AppToast, type UrlList, type UrlSchema } from '@nova/app';
import { type EstadoServicio, SERVICIO_ORDEN, type ServicioOrden } from '../data-access/servicios.models';

/** Búsqueda, página y orden de la URL como los pide el servidor; sin orden, por nombre. */
export function catalogoConsulta<S extends UrlSchema>(list: UrlList<S>) {
  const base = computed(() => {
    const q = list.query();
    const sortBy: ServicioOrden | undefined = SERVICIO_ORDEN.find((o) => o === q.sortBy);
    return {
      page: q.page,
      limit: q.limit,
      search: q.search,
      sortBy: sortBy ?? ('nombre' as const),
      sortDir: sortBy ? (q.sortDir ?? 'asc') : ('asc' as const),
    };
  });
  const orden = computed(() => [{ id: base().sortBy as string, desc: base().sortDir === 'desc' }]);
  const filtrando = computed(() => list.activeFilters() > 0 || !!list.search());
  return { base, orden, filtrando };
}

export interface FilaCatalogo {
  id: number;
  nombre: string;
  estado: EstadoServicio;
  eliminable: boolean;
  clientes: number;
}

export interface ManejoFila {
  editar: () => void;
  cambiarEstado: () => void;
  eliminar: () => void;
}

/** Menú "⋯". `motivo` explica por qué no se puede eliminar. */
export function accionesCatalogo(fila: FilaCatalogo, motivo: string, manejo: ManejoFila): readonly AppMenuItem[] {
  const activo = fila.estado === 'ACTIVO';
  return [
    { label: 'Editar', icon: 'lucidePencil', run: manejo.editar },
    { label: activo ? 'Desactivar' : 'Activar', icon: activo ? 'lucideBan' : 'lucideCircleCheck', run: manejo.cambiarEstado },
    {
      label: 'Eliminar',
      icon: 'lucideTrash2',
      tone: 'danger',
      disabled: !fila.eliminable,
      hint: fila.eliminable ? undefined : motivo,
      run: manejo.eliminar,
    },
  ];
}

interface Textos {
  /** "el plan", "el servicio". */
  articulo: string;
  /** "Plan", "Servicio". */
  nombre: string;
}

/**
 * Confirmaciones y avisos de las dos listas. Un rechazo del servidor ya trae su
 * toast: aquí no se muestra otro.
 */
export function injectOperacionesCatalogo({ articulo, nombre }: Textos) {
  const confirm = inject(AppConfirm);
  const toast = inject(AppToast);

  const intentar = async (accion: () => Promise<unknown>, exito: string): Promise<boolean> => {
    try {
      await accion();
    } catch {
      return false;
    }
    toast.success(exito);
    return true;
  };

  return {
    async cambiarEstado(fila: FilaCatalogo, guardar: (estado: EstadoServicio) => Promise<unknown>): Promise<void> {
      if (fila.estado === 'INACTIVO') {
        await intentar(() => guardar('ACTIVO'), `${nombre} activado`);
        return;
      }
      const ok = await confirm.ask({
        title: `¿Desactivar ${articulo} ${fila.nombre}?`,
        description: 'No se podrá asignar a más clientes. Los que ya lo tienen lo conservan.',
        confirmLabel: 'Desactivar',
      });
      if (ok) await intentar(() => guardar('INACTIVO'), `${nombre} desactivado`);
    },

    async eliminar<S extends UrlSchema>(
      fila: FilaCatalogo,
      borrar: () => Promise<unknown>,
      list: UrlList<S>,
      filasEnPagina: number,
    ): Promise<void> {
      const ok = await confirm.ask({
        title: `¿Eliminar ${articulo} ${fila.nombre}?`,
        description: 'Nunca se usó: deja de existir en las listas.',
        confirmLabel: `Eliminar ${nombre.toLowerCase()}`,
        tone: 'danger',
      });
      if (!ok || !(await intentar(borrar, `${nombre} eliminado`))) return;
      const { pageIndex, pageSize } = list.pagination();
      if (filasEnPagina === 1 && pageIndex > 0) list.setPagination({ pageIndex: pageIndex - 1, pageSize });
    },
  };
}
