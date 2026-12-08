import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { AppButton, AppCellDef, AppDataTable } from '@nova/app';
import type { SolucionTicket } from '../data-access/categorias.models';
import { injectEliminarSolucion, injectSolucionesList } from '../data-access/categorias.queries';
import { accionesCategoria, injectCategoriasList, injectEliminarCategoria } from './categorias-lista';
import { solucionColumns } from './solucion.columns';
import { SolucionDialog } from './solucion-dialog';

@Component({
  selector: 'nv-soluciones-panel',
  imports: [AppDataTable, AppCellDef, AppButton, SolucionDialog],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
  template: `
    <app-data-table
      ariaLabel="Soluciones"
      tableId="soporte-soluciones"
      [data]="soluciones.data()?.data ?? []"
      [columns]="columns"
      [query]="soluciones"
      [getRowId]="rowId"
      [searchable]="true"
      searchMode="server"
      searchPlaceholder="Buscar por nombre o descripción…"
      [search]="vista.list.search()"
      (searchChange)="vista.list.setSearch($event)"
      paginationMode="server"
      [totalRows]="soluciones.data()?.meta?.total"
      [pagination]="vista.list.pagination()"
      (paginationChange)="vista.list.setPagination($event)"
      sortingMode="server"
      [sorting]="vista.orden()"
      (sortingChange)="vista.list.setSorting($event)"
      [clickableRows]="true"
      (rowClick)="abrir($event)"
      [emptyTitle]="vista.filtrando() ? 'Nada coincide con la búsqueda' : 'Todavía no hay soluciones'"
    >
      <ng-template appCell="nombre" let-row>
        <span class="flex min-w-0 flex-col">
          <span class="font-medium">{{ row.nombre }}</span>
          @if (row.descripcion) {
            <span class="text-muted-foreground line-clamp-1 text-xs font-normal">{{ row.descripcion }}</span>
          }
        </span>
      </ng-template>
      @if (vista.filtrando()) {
        <app-button appEmptyActions variant="outline" (click)="vista.list.reset()">Limpiar búsqueda</app-button>
      } @else {
        <app-button appEmptyActions leftIcon="lucidePlus" (click)="abrir(null)">Nueva solución</app-button>
      }
    </app-data-table>
    <nv-solucion-dialog [solucion]="editando()" [(open)]="dialogo" />
  `,
})
export class SolucionesPanel {
  private readonly eliminar = injectEliminarSolucion();
  private readonly confirmarEliminar = injectEliminarCategoria();

  protected readonly vista = injectCategoriasList();
  protected readonly soluciones = injectSolucionesList(() => this.vista.consulta());

  protected readonly dialogo = signal(false);
  protected readonly editando = signal<SolucionTicket | null>(null);

  protected readonly rowId = (s: SolucionTicket) => String(s.id);
  protected readonly columns = solucionColumns((solucion) =>
    accionesCategoria(
      () => this.abrir(solucion),
      () => void this.borrar(solucion),
    ),
  );

  /** `null` abre el alta. La llama también la acción de la cabecera. */
  abrir(solucion: SolucionTicket | null): void {
    this.editando.set(solucion);
    this.dialogo.set(true);
  }

  private borrar(solucion: SolucionTicket): Promise<void> {
    return this.confirmarEliminar({
      title: `¿Eliminar la solución ${solucion.nombre}?`,
      tickets: solucion.tickets,
      confirmLabel: 'Eliminar solución',
      exito: 'Solución eliminada',
      list: this.vista.list,
      filasEnPagina: this.soluciones.data()?.data.length ?? 0,
      eliminar: () => this.eliminar.mutateAsync(solucion.id),
    });
  }
}
