import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { lucideDownload } from '@ng-icons/lucide';
import { AppButton, AppCellDef, AppDataTable, AppPage, injectUrlList, urlDay, urlEnum, urlId, urlMonth } from '@nova/app';
import { ESTADOS_FACTURA } from '@nova/core/facturacion';
import { injectInvalidateOn } from '@nova/core/realtime';
import type { Factura, FacturasQuery } from '../data-access/facturacion.models';
import { facturacionKeys, injectExportarFacturas, injectFacturasList } from '../data-access/facturacion.queries';
import { FacturaCliente } from '../ui/factura-cliente';
import { FacturaFiltros } from '../ui/factura-filtros';
import { FacturaResumen } from '../ui/factura-resumen';
import { facturaColumns } from '../ui/factura.columns';

/** Todas las facturas de internet, con su dinero arriba. */
@Component({
  selector: 'nv-factura-list-page',
  imports: [AppPage, AppDataTable, AppCellDef, AppButton, FacturaFiltros, FacturaResumen, FacturaCliente],
  providers: [provideIcons({ lucideDownload })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page title="Facturas" backLink="/" [breadcrumbs]="[{ label: 'Facturas' }]">
      <app-button
        appPageActions
        variant="outline"
        leftIcon="lucideDownload"
        [loading]="exportar.isPending()"
        [disabled]="!facturas.data()?.meta?.total"
        (click)="exportar.mutate(consulta())"
      >
        Descargar Excel
      </app-button>
      <nv-factura-resumen [resumen]="facturas.data()?.resumen" [cargando]="facturas.isPending()" />
      <section aria-label="Filtros" class="bg-card flex flex-col gap-2 rounded-xl border p-2 shadow-xs sm:flex-row sm:items-start">
        <nv-factura-filtros [value]="list.query()" (changed)="list.patch($event)" />
        @if (list.activeFilters() > 0) {
          <app-button variant="ghost" leftIcon="lucideRotateCcw" (click)="list.reset()">Limpiar filtros</app-button>
        }
      </section>
      @if (list.query().estado) {
        <p class="text-muted-foreground text-xs">Las cifras de arriba no consideran el filtro de estado.</p>
      }
      <app-data-table
        [data]="facturas.data()?.data ?? []"
        [columns]="columns"
        [query]="facturas"
        [getRowId]="rowId"
        tableId="facturas"
        paginationMode="server"
        [totalRows]="facturas.data()?.meta?.total"
        [pagination]="list.pagination()"
        (paginationChange)="list.setPagination($event)"
        [searchable]="true"
        searchMode="server"
        searchPlaceholder="Buscar por cliente, teléfono, IP, sector, dirección o boleta…"
        [search]="list.search()"
        (searchChange)="list.setSearch($event)"
        sortingMode="server"
        [sorting]="list.sorting()"
        (sortingChange)="list.setSorting($event)"
        [clickableRows]="true"
        (rowClick)="abrir($event)"
        [exportable]="false"
        ariaLabel="Facturas"
        [emptyTitle]="filtrando() ? 'Nada coincide con la búsqueda' : 'Todavía no hay facturas'"
      >
        <ng-template appCell="cliente" let-f><nv-factura-cliente [factura]="f" /></ng-template>
        @if (filtrando()) {
          <app-button appEmptyActions variant="outline" (click)="limpiar()">Limpiar filtros</app-button>
        }
      </app-data-table>
    </app-page>
  `,
})
export class FacturaListPage {
  private readonly router = inject(Router);

  protected readonly list = injectUrlList({
    mes: urlMonth(),
    estado: urlEnum(ESTADOS_FACTURA),
    zonaId: urlId(),
    departamentoId: urlId(),
    municipioId: urlId(),
    sectorId: urlId(),
    cobradorId: urlId(),
    pagoDesde: urlDay(),
    pagoHasta: urlDay(),
  });

  /** La ruta no admite `sortBy`: solo se envía el sentido, y solo si se pidió ordenar por emisión. */
  protected readonly consulta = computed<FacturasQuery>(() => {
    const { sortBy, sortDir, search, ...consulta } = this.list.query();
    return { ...consulta, search: search || undefined, sortDir: sortBy === 'creadoEn' ? (sortDir ?? undefined) : undefined };
  });
  protected readonly facturas = injectFacturasList(() => this.consulta());
  protected readonly exportar = injectExportarFacturas();
  protected readonly filtrando = computed(() => this.list.activeFilters() > 0 || !!this.list.search());

  protected readonly columns = facturaColumns();
  protected readonly rowId = (f: Factura) => String(f.id);

  constructor() {
    injectInvalidateOn(['facturacion:cambiada'], [facturacionKeys.all]);
  }

  protected limpiar(): void {
    this.list.reset();
  }

  protected abrir(factura: Factura): void {
    void this.router.navigate(['/facturas', factura.id]);
  }
}
