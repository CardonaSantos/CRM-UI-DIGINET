import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { Router } from '@angular/router';
import {
  AppButton,
  AppDataTable,
  AppPage,
  AppPageFilters,
  AppPageTabs,
  AppSegmented,
  injectUrlList,
  urlDay,
  urlEnum,
  urlId,
} from '@nova/app';
import {
  ESTADOS_SESION,
  type Jornada,
  type JornadasQuery,
} from '../data-access/tracking.models';
import { injectJornadas } from '../data-access/tracking.queries';
import { JornadaFiltrosForm } from '../ui/jornada-filtros';
import { jornadaColumns } from '../ui/tracking.columns';
import { SECCIONES_TRACKING, injectIrASeccion } from '../ui/tracking-secciones';

/** Las jornadas de los técnicos, día por día. */
@Component({
  selector: 'nv-jornada-list-page',
  imports: [
    AppPage,
    AppPageFilters,
    AppPageTabs,
    AppSegmented,
    AppDataTable,
    AppButton,
    JornadaFiltrosForm,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page
      title="Jornadas y ubicación"
      backLink="/"
      [breadcrumbs]="[{ label: 'Jornadas y ubicación' }]"
      [activeFilters]="list.activeFilters()"
    >
      <app-segmented
        appPageTabs
        ariaLabel="Sección de jornadas y ubicación"
        [options]="secciones"
        value="jornadas"
        (valueChange)="irA($event)"
      />
      <nv-jornada-filtros
        appPageFilters
        [value]="filtros()"
        (changed)="cambiar($event)"
      />
      <app-data-table
        [data]="jornadas.data()?.data ?? []"
        [columns]="columns"
        [query]="jornadas"
        [getRowId]="rowId"
        tableId="tracking-jornadas"
        paginationMode="server"
        [totalRows]="jornadas.data()?.meta?.total"
        [pagination]="list.pagination()"
        (paginationChange)="list.setPagination($event)"
        [searchable]="true"
        searchMode="server"
        searchPlaceholder="Nombre, correo o teléfono…"
        [search]="list.search()"
        (searchChange)="list.setSearch($event)"
        [sortable]="false"
        [clickableRows]="true"
        (rowClick)="abrir($event)"
        [exportable]="false"
        ariaLabel="Jornadas de los técnicos"
        [emptyTitle]="
          filtrando()
            ? 'Nada coincide con la búsqueda'
            : 'Todavía no hay jornadas'
        "
      >
        @if (filtrando()) {
          <app-button appEmptyActions variant="outline" (click)="list.reset()"
            >Limpiar filtros</app-button
          >
        }
      </app-data-table>
    </app-page>
  `,
})
export class JornadaListPage {
  private readonly router = inject(Router);
  protected readonly secciones = SECCIONES_TRACKING;
  protected readonly irA = injectIrASeccion();

  protected readonly list = injectUrlList({
    tecnicoId: urlId(),
    fechaDesde: urlDay(),
    fechaHasta: urlDay(),
    estadoSesion: urlEnum(ESTADOS_SESION),
  });
  protected readonly filtros = computed(() => {
    const v = this.list.query();
    return {
      tecnicoId: v.tecnicoId ?? undefined,
      fechaDesde: v.fechaDesde ?? undefined,
      fechaHasta: v.fechaHasta ?? undefined,
      estadoSesion: v.estadoSesion ?? undefined,
    };
  });
  /** La ruta no admite `sortBy`: solo `sortDir`. */
  private readonly consulta = computed((): JornadasQuery => {
    const { page, limit, search, sortDir } = this.list.query();
    return {
      ...this.filtros(),
      page,
      limit,
      search: search || undefined,
      sortDir: sortDir ?? undefined,
    };
  });
  protected readonly jornadas = injectJornadas(() => this.consulta());
  protected readonly filtrando = computed(
    () => this.list.activeFilters() > 0 || !!this.list.search(),
  );

  protected readonly columns = jornadaColumns();
  protected readonly rowId = (j: Jornada) => String(j.asistenciaId);

  protected cambiar(cambios: Partial<ReturnType<typeof this.filtros>>): void {
    this.list.patch(
      Object.fromEntries(
        Object.entries(cambios).map(([clave, v]) => [clave, v ?? null]),
      ),
    );
  }

  protected abrir(jornada: Jornada): void {
    void this.router.navigate(['/tracking/jornadas', jornada.asistenciaId]);
  }
}
