import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { AppButton, AppDataTable, AppPage, AppPageFilters, injectUrlList, urlDay, urlEnum, urlId } from '@nova/app';
import { type AuditoriaQuery, BUSQUEDA_AUDITORIA_MAXIMA, type RegistroAuditoria } from '../data-access/auditoria.models';
import { injectAuditoriaList } from '../data-access/auditoria.queries';
import { AuditoriaDetalle } from '../ui/auditoria-detalle';
import { ACCIONES, AuditoriaFiltros, ORIGENES } from '../ui/auditoria-filtros';
import { auditoriaColumns } from '../ui/auditoria.columns';

/** Todo lo que se ha hecho con las cuentas PPPoE, de lo más nuevo a lo más viejo. */
@Component({
  selector: 'nv-auditoria-list-page',
  imports: [AppPage, AppPageFilters, AppDataTable, AppButton, AuditoriaFiltros, AuditoriaDetalle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page title="Auditoría PPPoE" backLink="/" [breadcrumbs]="[{ label: 'PPPoE' }, { label: 'Auditoría' }]" [activeFilters]="filtrosActivos()">
      <nv-auditoria-filtros appPageFilters [value]="list.query()" (changed)="list.patch($event)" />
      <app-data-table
        [data]="registros.data()?.data ?? []"
        [columns]="columns"
        [query]="registros"
        [getRowId]="rowId"
        tableId="pppoe-auditoria"
        paginationMode="server"
        [totalRows]="registros.data()?.meta?.total"
        [pagination]="list.pagination()"
        (paginationChange)="list.setPagination($event)"
        [searchable]="true"
        searchMode="server"
        searchPlaceholder="Buscar cliente, usuario o texto…"
        [search]="list.search()"
        (searchChange)="list.setSearch($event)"
        [sortable]="false"
        [clickableRows]="true"
        (rowClick)="abierto.set($event)"
        [exportable]="false"
        ariaLabel="Auditoría PPPoE"
        [emptyTitle]="filtrando() ? 'Nada coincide con la búsqueda' : 'Todavía no hay movimientos'"
      >
        @if (filtrando()) {
          <app-button appEmptyActions variant="outline" (click)="list.reset()">Limpiar filtros</app-button>
        }
      </app-data-table>
    </app-page>
    <nv-auditoria-detalle [(registro)]="abierto" />
  `,
})
export class AuditoriaListPage {
  protected readonly list = injectUrlList({
    accion: urlEnum(ACCIONES),
    origen: urlEnum(ORIGENES),
    operadorId: urlId(),
    clienteId: urlId(),
    cuentaPppoeId: urlId(),
    fechaDesde: urlDay(),
    fechaHasta: urlDay(),
  });
  private readonly consulta = computed((): AuditoriaQuery => {
    const { page, limit, search, accion, origen, operadorId, clienteId, cuentaPppoeId, fechaDesde, fechaHasta } = this.list.query();
    return { page, limit, search: search.slice(0, BUSQUEDA_AUDITORIA_MAXIMA) || undefined, accion, origen, operadorId, clienteId, cuentaPppoeId, fechaDesde, fechaHasta };
  });
  protected readonly registros = injectAuditoriaList(() => this.consulta());

  protected readonly filtrosActivos = computed(() => {
    const { accion, origen, operadorId, clienteId, cuentaPppoeId, fechaDesde, fechaHasta } = this.list.query();
    return [accion, origen, operadorId, clienteId, cuentaPppoeId, fechaDesde ?? fechaHasta].filter((v) => v !== null && v !== undefined).length;
  });
  protected readonly filtrando = computed(() => this.filtrosActivos() > 0 || !!this.list.search());

  protected readonly abierto = signal<RegistroAuditoria | null>(null);
  protected readonly columns = auditoriaColumns();
  protected readonly rowId = (r: RegistroAuditoria) => String(r.id);
}
