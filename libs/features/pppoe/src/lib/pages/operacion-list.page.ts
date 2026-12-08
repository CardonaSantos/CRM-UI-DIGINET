import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AppButton, AppDataTable, AppPage, AppPageFilters, AppSegmented, injectUrlList, urlDay, urlEnum, urlId } from '@nova/app';
import { ESTADOS_DE_VISTA, type OperacionFila, type OperacionesFiltros, type OperacionesQuery, ORIGENES_OPERACION, TIPOS_OPERACION, VISTAS_OPERACION, type VistaOperaciones } from '../data-access/operaciones.models';
import { injectOperacionesContadores, injectOperacionesList } from '../data-access/operaciones.queries';
import { vistasOperaciones } from '../ui/operacion-datos';
import { OperacionFiltros } from '../ui/operacion-filtros';
import { operacionColumns } from '../ui/operacion.columns';

/** Las órdenes enviadas a los routers y cómo terminó cada una. */
@Component({
  selector: 'nv-operacion-list-page',
  imports: [AppPage, AppPageFilters, AppSegmented, AppDataTable, AppButton, OperacionFiltros],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page title="Operaciones PPPoE" backLink="/" [breadcrumbs]="[{ label: 'PPPoE' }, { label: 'Operaciones' }]" [activeFilters]="filtrosActivos()">
      <nv-operacion-filtros appPageFilters [value]="list.query()" (changed)="list.patch($event)" />
      <app-segmented ariaLabel="Resultado de las operaciones" [options]="vistas()" [value]="vista()" (valueChange)="cambiarVista($event)" />
      <app-data-table
        [data]="operaciones.data()?.data ?? []"
        [columns]="columns"
        [query]="operaciones"
        [getRowId]="rowId"
        tableId="pppoe-operaciones"
        paginationMode="server"
        [totalRows]="operaciones.data()?.meta?.total"
        [pagination]="list.pagination()"
        (paginationChange)="list.setPagination($event)"
        [searchable]="true"
        searchMode="server"
        searchPlaceholder="Buscar cliente o usuario…"
        [search]="list.search()"
        (searchChange)="list.setSearch($event)"
        [sortable]="false"
        [clickableRows]="true"
        (rowClick)="abrir($event)"
        [exportable]="false"
        ariaLabel="Operaciones PPPoE"
        [emptyTitle]="vacio()"
      >
        @if (filtrando()) {
          <app-button appEmptyActions variant="outline" (click)="list.reset()">Limpiar filtros</app-button>
        }
      </app-data-table>
    </app-page>
  `,
})
export class OperacionListPage {
  private readonly router = inject(Router);

  protected readonly list = injectUrlList({
    vista: urlEnum(VISTAS_OPERACION),
    tipo: urlEnum(TIPOS_OPERACION),
    origen: urlEnum(ORIGENES_OPERACION),
    mikrotikRouterId: urlId(),
    cuentaPppoeId: urlId(),
    fechaDesde: urlDay(),
    fechaHasta: urlDay(),
  });

  private readonly filtros = computed((): OperacionesFiltros => {
    const { search, tipo, origen, mikrotikRouterId, cuentaPppoeId, fechaDesde, fechaHasta } = this.list.query();
    return { search: search.slice(0, 255) || undefined, tipos: tipo ? [tipo] : undefined, origenes: origen ? [origen] : undefined, mikrotikRouterId, cuentaPppoeId, fechaDesde, fechaHasta };
  });
  private readonly consulta = computed((): OperacionesQuery => {
    const { page, limit, vista } = this.list.query();
    return { page, limit, ...this.filtros(), estados: vista ? ESTADOS_DE_VISTA[vista] : undefined };
  });
  protected readonly operaciones = injectOperacionesList(() => this.consulta());
  protected readonly contadores = injectOperacionesContadores(() => this.filtros());

  protected readonly vista = computed((): VistaOperaciones => this.list.query().vista ?? 'todas');
  protected readonly vistas = computed(() => vistasOperaciones(this.contadores.data()));
  protected readonly filtrosActivos = computed(() => {
    const { tipo, origen, mikrotikRouterId, cuentaPppoeId, fechaDesde, fechaHasta } = this.list.query();
    return [tipo, origen, mikrotikRouterId, cuentaPppoeId, fechaDesde ?? fechaHasta].filter((v) => v !== null && v !== undefined).length;
  });
  protected readonly filtrando = computed(() => this.filtrosActivos() > 0 || !!this.list.search());
  protected readonly vacio = computed(() => {
    if (this.filtrando()) return 'Nada coincide con la búsqueda';
    return this.vista() === 'todas' ? 'Todavía no hay operaciones' : 'No hay operaciones en este estado';
  });

  protected readonly columns = operacionColumns();
  protected readonly rowId = (o: OperacionFila) => String(o.id);

  protected cambiarVista(vista: VistaOperaciones): void {
    this.list.patch({ vista: vista === 'todas' ? null : vista });
  }

  protected abrir(o: OperacionFila): void {
    void this.router.navigate(['/pppoe/operaciones', o.id]);
  }
}
