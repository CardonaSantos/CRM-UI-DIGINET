import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { lucidePlus } from '@ng-icons/lucide';
import { AppButton, AppDataTable, AppPage, type AppPageAction, AppPageFilters, AppSegmented, injectUrlList, urlDay, urlEnum } from '@nova/app';
import { Authorization, CRM_PERMISSION } from '@nova/core/auth';
import { type DesinstalacionFila, type DesinstalacionesFiltros, type DesinstalacionesQuery, ESTADOS_DESINSTALACION, MOTIVOS_DESINSTALACION, TIPOS_DESINSTALACION } from '../data-access/desinstalaciones.models';
import { injectDesinstalacionesContadores, injectDesinstalacionesLista } from '../data-access/desinstalaciones.queries';
import { type VistaDesinstalaciones, vistas } from '../ui/desinstalacion-datos';
import { DesinstalacionFiltros } from '../ui/desinstalacion-filtros';
import { desinstalacionColumns } from '../ui/desinstalacion.columns';

/** Las desinstalaciones registradas, por estado. */
@Component({
  selector: 'nv-desinstalacion-list-page',
  imports: [AppPage, AppPageFilters, AppSegmented, AppDataTable, AppButton, DesinstalacionFiltros],
  providers: [provideIcons({ lucidePlus })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page title="Desinstalaciones" backLink="/" [breadcrumbs]="[{ label: 'Desinstalaciones' }]" [actions]="acciones" [activeFilters]="filtrosActivos()">
      <nv-desinstalacion-filtros appPageFilters [value]="list.query()" (changed)="list.patch($event)" />
      <app-segmented ariaLabel="Estado de las desinstalaciones" [options]="opciones()" [value]="vista()" (valueChange)="cambiarVista($event)" />
      <app-data-table
        [data]="desinstalaciones.data()?.data ?? []"
        [columns]="columns"
        [query]="desinstalaciones"
        [getRowId]="rowId"
        tableId="desinstalaciones"
        paginationMode="server"
        [totalRows]="desinstalaciones.data()?.meta?.total"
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
        ariaLabel="Desinstalaciones"
        [emptyTitle]="vacio()"
      >
        @if (filtrando()) {
          <app-button appEmptyActions variant="outline" (click)="limpiar()">Limpiar filtros</app-button>
        } @else if (puedeCrear) {
          <app-button appEmptyActions (click)="nueva()">Nueva desinstalación</app-button>
        }
      </app-data-table>
    </app-page>
  `,
})
export class DesinstalacionListPage {
  private readonly router = inject(Router);
  protected readonly puedeCrear = inject(Authorization).can(CRM_PERMISSION.DESINSTALACIONES_CREAR);
  protected readonly acciones: readonly AppPageAction[] = [{ label: 'Nueva desinstalación', icon: 'lucidePlus', primary: true, hidden: !this.puedeCrear, run: () => this.nueva() }];

  protected readonly list = injectUrlList({ vista: urlEnum(ESTADOS_DESINSTALACION), tipo: urlEnum(TIPOS_DESINSTALACION), motivo: urlEnum(MOTIVOS_DESINSTALACION), desde: urlDay(), hasta: urlDay() });
  protected readonly vista = computed((): VistaDesinstalaciones => this.list.query().vista ?? 'todas');

  private readonly filtros = computed((): DesinstalacionesFiltros => {
    const { tipo, motivo, desde, hasta, search } = this.list.query();
    return { tipo, motivo, fechaProgramadaDesde: desde, fechaProgramadaHasta: hasta, search: search || undefined };
  });
  private readonly consulta = computed((): DesinstalacionesQuery => {
    const { page, limit, vista } = this.list.query();
    return { ...this.filtros(), page, limit, estado: vista };
  });

  protected readonly desinstalaciones = injectDesinstalacionesLista(() => this.consulta());
  protected readonly contadores = injectDesinstalacionesContadores(() => this.filtros());
  protected readonly opciones = computed(() => vistas(this.contadores.data()));

  protected readonly filtrosActivos = computed(() => {
    const { tipo, motivo, desde, hasta } = this.list.query();
    return [tipo, motivo, desde ?? hasta].filter((v) => v !== null && v !== undefined).length;
  });
  protected readonly filtrando = computed(() => this.filtrosActivos() > 0 || !!this.list.search());
  protected readonly vacio = computed(() => {
    if (this.filtrando()) return 'Nada coincide con la búsqueda';
    return this.vista() === 'todas' ? 'Todavía no hay desinstalaciones' : 'No hay desinstalaciones en este estado';
  });

  protected readonly columns = desinstalacionColumns();
  protected readonly rowId = (d: DesinstalacionFila) => String(d.id);

  protected nueva(): void {
    void this.router.navigate(['/desinstalaciones/nueva']);
  }

  protected cambiarVista(vista: VistaDesinstalaciones): void {
    this.list.patch({ vista: vista === 'todas' ? null : vista });
  }

  protected limpiar(): void {
    this.list.patch({ tipo: null, motivo: null, desde: null, hasta: null });
    this.list.setSearch('');
  }

  protected abrir(d: DesinstalacionFila): void {
    void this.router.navigate(['/desinstalaciones', d.id]);
  }
}
