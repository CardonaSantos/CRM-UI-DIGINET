import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { lucidePlus } from '@ng-icons/lucide';
import { AppButton, AppDataTable, AppPage, type AppPageAction, AppPageFilters, AppSegmented, injectUrlList, urlDay, urlEnum, urlId } from '@nova/app';
import { Authorization, CRM_PERMISSION } from '@nova/core/auth';
import { ESTADOS_INSTALACION, type InstalacionFila, type InstalacionesFiltros, type InstalacionesQuery, TIPOS_INSTALACION } from '../data-access/instalaciones.models';
import { injectInstalacionesContadores, injectInstalacionesLista } from '../data-access/instalaciones.queries';
import { type VistaInstalaciones, vistas } from '../ui/instalacion-datos';
import { InstalacionFiltros } from '../ui/instalacion-filtros';
import { instalacionColumns } from '../ui/instalacion.columns';

/** Las instalaciones registradas, por estado. */
@Component({
  selector: 'nv-instalacion-list-page',
  imports: [AppPage, AppPageFilters, AppSegmented, AppDataTable, AppButton, InstalacionFiltros],
  providers: [provideIcons({ lucidePlus })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page title="Instalaciones" backLink="/" [breadcrumbs]="[{ label: 'Instalaciones' }]" [activeFilters]="filtrosActivos()" [actions]="acciones">
      <nv-instalacion-filtros appPageFilters [value]="list.query()" (changed)="list.patch($event)" />
      <app-segmented ariaLabel="Estado de las instalaciones" [options]="opciones()" [value]="vista()" (valueChange)="cambiarVista($event)" />
      <app-data-table
        [data]="instalaciones.data()?.data ?? []"
        [columns]="columns"
        [query]="instalaciones"
        [getRowId]="rowId"
        tableId="instalaciones"
        paginationMode="server"
        [totalRows]="instalaciones.data()?.meta?.total"
        [pagination]="list.pagination()"
        (paginationChange)="list.setPagination($event)"
        [searchable]="true"
        searchMode="server"
        searchPlaceholder="Buscar por cliente, teléfono o dirección…"
        [search]="list.search()"
        (searchChange)="list.setSearch($event)"
        [sortable]="false"
        [clickableRows]="true"
        (rowClick)="abrir($event)"
        [exportable]="false"
        ariaLabel="Instalaciones"
        [emptyTitle]="vacio()"
      >
        @if (filtrando()) {
          <app-button appEmptyActions variant="outline" (click)="limpiar()">Limpiar filtros</app-button>
        } @else if (puedeCrear && vista() === 'todas') {
          <app-button appEmptyActions leftIcon="lucidePlus" (click)="nueva()">Nueva instalación</app-button>
        }
      </app-data-table>
    </app-page>
  `,
})
export class InstalacionListPage {
  private readonly router = inject(Router);
  protected readonly puedeCrear = inject(Authorization).can(CRM_PERMISSION.INSTALACIONES_CREAR);
  protected readonly acciones: readonly AppPageAction[] = [{ label: 'Nueva instalación', icon: 'lucidePlus', primary: true, hidden: !this.puedeCrear, run: () => this.nueva() }];

  protected readonly list = injectUrlList({ vista: urlEnum(ESTADOS_INSTALACION), tipo: urlEnum(TIPOS_INSTALACION), tecnicoId: urlId(), desde: urlDay(), hasta: urlDay() });
  protected readonly vista = computed((): VistaInstalaciones => this.list.query().vista ?? 'todas');

  private readonly filtros = computed((): InstalacionesFiltros => {
    const { tipo, tecnicoId, desde, hasta, search } = this.list.query();
    return { tipo, tecnicoId, fechaProgramadaDesde: desde, fechaProgramadaHasta: hasta, search: search || undefined };
  });
  private readonly consulta = computed((): InstalacionesQuery => {
    const { page, limit, vista } = this.list.query();
    return { ...this.filtros(), page, limit, estado: vista };
  });

  protected readonly instalaciones = injectInstalacionesLista(() => this.consulta());
  protected readonly contadores = injectInstalacionesContadores(() => this.filtros());
  protected readonly opciones = computed(() => vistas(this.contadores.data()));

  protected readonly filtrosActivos = computed(() => {
    const { tipo, tecnicoId, desde, hasta } = this.list.query();
    return [tipo, tecnicoId, desde ?? hasta].filter((v) => v !== null && v !== undefined).length;
  });
  protected readonly filtrando = computed(() => this.filtrosActivos() > 0 || !!this.list.search());
  protected readonly vacio = computed(() => {
    if (this.filtrando()) return 'Nada coincide con la búsqueda';
    return this.vista() === 'todas' ? 'Todavía no hay instalaciones' : 'No hay instalaciones en este estado';
  });

  protected readonly columns = instalacionColumns();
  protected readonly rowId = (i: InstalacionFila) => String(i.id);

  protected cambiarVista(vista: VistaInstalaciones): void {
    this.list.patch({ vista: vista === 'todas' ? null : vista });
  }

  protected limpiar(): void {
    this.list.patch({ tipo: null, tecnicoId: null, desde: null, hasta: null });
    this.list.setSearch('');
  }

  protected nueva(): void {
    void this.router.navigate(['/instalaciones/nueva']);
  }

  protected abrir(i: InstalacionFila): void {
    void this.router.navigate(['/instalaciones', i.id]);
  }
}
