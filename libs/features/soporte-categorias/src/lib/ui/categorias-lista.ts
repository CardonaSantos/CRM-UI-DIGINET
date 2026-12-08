import { computed, inject } from '@angular/core';
import { type AppMenuItem, AppConfirm, AppToast, injectUrlList } from '@nova/app';
import { CATEGORIA_ORDEN, type CategoriasQuery } from '../data-access/categorias.models';

/** Búsqueda, página y orden en la URL; sin orden, por nombre. */
export function injectCategoriasList() {
  const list = injectUrlList({});
  const consulta = computed<CategoriasQuery>(() => {
    const q = list.query();
    const sortBy = CATEGORIA_ORDEN.find((o) => o === q.sortBy);
    return {
      page: q.page,
      limit: q.limit,
      search: q.search,
      sortBy: sortBy ?? 'nombre',
      sortDir: sortBy ? (q.sortDir ?? 'asc') : 'asc',
    };
  });
  const orden = computed(() => [{ id: consulta().sortBy as string, desc: consulta().sortDir === 'desc' }]);
  const filtrando = computed(() => !!list.search());
  return { list, consulta, orden, filtrando };
}

export type CategoriasList = ReturnType<typeof injectCategoriasList>;

export function accionesCategoria(editar: () => void, eliminar: () => void): readonly AppMenuItem[] {
  return [
    { label: 'Editar', icon: 'lucidePencil', run: editar },
    { label: 'Eliminar', icon: 'lucideTrash2', tone: 'danger', run: eliminar },
  ];
}

/** Qué pasa al eliminar: el servidor solo la oculta. */
export function avisoEliminar(tickets: number): string {
  const conservan = tickets === 1 ? ' El ticket que la usa la conserva.' : tickets ? ` Los ${tickets} tickets que la usan la conservan.` : '';
  return `Deja de ofrecerse.${conservan} Si la creas de nuevo con el mismo nombre, se recupera.`;
}

/** Confirmar, eliminar, avisar y retroceder si la página quedó vacía. */
export function injectEliminarCategoria() {
  const confirm = inject(AppConfirm);
  const toast = inject(AppToast);

  return async (opciones: {
    title: string;
    tickets: number;
    confirmLabel: string;
    exito: string;
    list: CategoriasList['list'];
    filasEnPagina: number;
    eliminar: () => Promise<unknown>;
  }): Promise<void> => {
    const { title, tickets, confirmLabel, exito, list, filasEnPagina, eliminar } = opciones;
    const ok = await confirm.ask({ title, description: avisoEliminar(tickets), confirmLabel, tone: 'danger' });
    if (!ok) return;
    try {
      await eliminar();
    } catch {
      return; // El toast del servidor ya salió.
    }
    toast.success(exito);
    const { pageIndex, pageSize } = list.pagination();
    if (filasEnPagina === 1 && pageIndex > 0) list.setPagination({ pageIndex: pageIndex - 1, pageSize });
  };
}
