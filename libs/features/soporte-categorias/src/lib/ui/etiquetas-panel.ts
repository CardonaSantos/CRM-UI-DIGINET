import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { AppButton, AppDataTable } from '@nova/app';
import type { EtiquetaTicket } from '../data-access/categorias.models';
import { injectEliminarEtiqueta, injectEtiquetasList } from '../data-access/categorias.queries';
import { accionesCategoria, injectCategoriasList, injectEliminarCategoria } from './categorias-lista';
import { etiquetaColumns } from './etiqueta.columns';
import { EtiquetaDialog } from './etiqueta-dialog';

@Component({
  selector: 'nv-etiquetas-panel',
  imports: [AppDataTable, AppButton, EtiquetaDialog],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
  template: `
    <app-data-table
      ariaLabel="Etiquetas"
      tableId="soporte-etiquetas"
      [data]="etiquetas.data()?.data ?? []"
      [columns]="columns"
      [query]="etiquetas"
      [getRowId]="rowId"
      [searchable]="true"
      searchMode="server"
      searchPlaceholder="Buscar por nombre…"
      [search]="vista.list.search()"
      (searchChange)="vista.list.setSearch($event)"
      paginationMode="server"
      [totalRows]="etiquetas.data()?.meta?.total"
      [pagination]="vista.list.pagination()"
      (paginationChange)="vista.list.setPagination($event)"
      sortingMode="server"
      [sorting]="vista.orden()"
      (sortingChange)="vista.list.setSorting($event)"
      [clickableRows]="true"
      (rowClick)="abrir($event)"
      [emptyTitle]="vista.filtrando() ? 'Nada coincide con la búsqueda' : 'Todavía no hay etiquetas'"
    >
      @if (vista.filtrando()) {
        <app-button appEmptyActions variant="outline" (click)="vista.list.reset()">Limpiar búsqueda</app-button>
      } @else {
        <app-button appEmptyActions leftIcon="lucidePlus" (click)="abrir(null)">Nueva etiqueta</app-button>
      }
    </app-data-table>
    <nv-etiqueta-dialog [etiqueta]="editando()" [(open)]="dialogo" />
  `,
})
export class EtiquetasPanel {
  private readonly eliminar = injectEliminarEtiqueta();
  private readonly confirmarEliminar = injectEliminarCategoria();

  protected readonly vista = injectCategoriasList();
  protected readonly etiquetas = injectEtiquetasList(() => this.vista.consulta());

  protected readonly dialogo = signal(false);
  protected readonly editando = signal<EtiquetaTicket | null>(null);

  protected readonly rowId = (e: EtiquetaTicket) => String(e.id);
  protected readonly columns = etiquetaColumns((etiqueta) =>
    accionesCategoria(
      () => this.abrir(etiqueta),
      () => void this.borrar(etiqueta),
    ),
  );

  /** `null` abre el alta. La llama también la acción de la cabecera. */
  abrir(etiqueta: EtiquetaTicket | null): void {
    this.editando.set(etiqueta);
    this.dialogo.set(true);
  }

  private borrar(etiqueta: EtiquetaTicket): Promise<void> {
    return this.confirmarEliminar({
      title: `¿Eliminar la etiqueta ${etiqueta.nombre}?`,
      tickets: etiqueta.tickets,
      confirmLabel: 'Eliminar etiqueta',
      exito: 'Etiqueta eliminada',
      list: this.vista.list,
      filasEnPagina: this.etiquetas.data()?.data.length ?? 0,
      eliminar: () => this.eliminar.mutateAsync(etiqueta.id),
    });
  }
}
