import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AppButton, AppDataTable, AppPage, injectUrlList } from '@nova/app';
import { injectInvalidateOn } from '@nova/core/realtime';
import type { EliminadasQuery, FacturaEliminada } from '../data-access/facturacion.models';
import { facturacionKeys, injectFacturasEliminadas } from '../data-access/facturacion.queries';
import { facturaEliminadaColumns } from '../ui/factura-eliminada.columns';

/** Quién eliminó qué factura y por qué. Solo se consulta. */
@Component({
  selector: 'nv-factura-eliminada-list-page',
  imports: [AppPage, AppDataTable, AppButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page title="Facturas eliminadas" backLink="/" [breadcrumbs]="[{ label: 'Facturas eliminadas' }]">
      <app-data-table
        [data]="eliminadas.data()?.data ?? []"
        [columns]="columns"
        [query]="eliminadas"
        [getRowId]="rowId"
        tableId="facturas-eliminadas"
        paginationMode="server"
        [totalRows]="eliminadas.data()?.meta?.total"
        [pagination]="list.pagination()"
        (paginationChange)="list.setPagination($event)"
        [searchable]="true"
        searchMode="server"
        searchPlaceholder="Buscar por motivo o periodo (202603)…"
        [search]="list.search()"
        (searchChange)="list.setSearch($event)"
        [sortable]="false"
        [clickableRows]="true"
        (rowClick)="abrir($event)"
        ariaLabel="Facturas eliminadas"
        [emptyTitle]="list.search() ? 'Nada coincide con la búsqueda' : 'No se ha eliminado ninguna factura'"
      >
        @if (list.search()) {
          <app-button appEmptyActions variant="outline" (click)="list.reset()">Limpiar búsqueda</app-button>
        }
      </app-data-table>
    </app-page>
  `,
})
export class FacturaEliminadaListPage {
  private readonly router = inject(Router);

  protected readonly list = injectUrlList({});
  private readonly consulta = computed<EliminadasQuery>(() => {
    const { page, limit, search } = this.list.query();
    return { page, limit, search: search || undefined };
  });
  protected readonly eliminadas = injectFacturasEliminadas(() => this.consulta());

  protected readonly columns = facturaEliminadaColumns();
  protected readonly rowId = (f: FacturaEliminada) => String(f.id);

  constructor() {
    injectInvalidateOn(['facturacion:cambiada'], [facturacionKeys.all]);
  }

  /** La factura ya no existe: se abre su cliente. */
  protected abrir(registro: FacturaEliminada): void {
    if (registro.cliente) void this.router.navigate(['/clientes', registro.cliente.id], { queryParams: { tab: 'facturas' } });
  }
}
