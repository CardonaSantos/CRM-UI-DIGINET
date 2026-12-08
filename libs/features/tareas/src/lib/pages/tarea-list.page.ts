import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import {
  AppButton,
  AppDataTable,
  AppPage,
  AppPageFilters,
  AppPageTabs,
  AppSegmented,
  injectUrlList,
  injectUrlTab,
  urlDay,
  urlEnum,
  urlId,
} from '@nova/app';
import { Authorization, CRM_PERMISSION } from '@nova/core/auth';
import { injectZonasOpciones } from '@nova/core/catalogs';
import { ESTADOS_EJECUCION, type Ejecucion, type EjecucionesQuery } from '../data-access/tareas.models';
import { injectEjecuciones } from '../data-access/tareas.queries';
import { EjecucionDetalle } from '../ui/ejecucion-detalle';
import { EjecucionFiltrosForm } from '../ui/ejecucion-filtros';
import { ejecucionColumns } from '../ui/ejecucion.columns';
import { TareasManuales } from '../ui/tareas-manuales';

const PESTANAS = ['ejecuciones', 'manuales'] as const;

/** El registro de lo que el servidor corre solo y, para el super administrador, lo que puede lanzar a mano. */
@Component({
  selector: 'nv-tarea-list-page',
  imports: [AppPage, AppPageFilters, AppPageTabs, AppSegmented, AppDataTable, AppButton, EjecucionFiltrosForm, EjecucionDetalle, TareasManuales],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (tab.value() === 'manuales' && puedeEjecutar) {
      <app-page title="Tareas programadas" backLink="/" [breadcrumbs]="[{ label: 'Tareas programadas' }]">
        <app-segmented appPageTabs ariaLabel="Qué ver" [options]="vistas" [value]="tab.value()" (valueChange)="tab.set($event)" />
        <nv-tareas-manuales />
      </app-page>
    } @else {
      <app-page
        title="Tareas programadas"
        backLink="/"
        [breadcrumbs]="[{ label: 'Tareas programadas' }]"
        [activeFilters]="list.activeFilters()"
      >
        @if (puedeEjecutar) {
          <app-segmented appPageTabs ariaLabel="Qué ver" [options]="vistas" [value]="tab.value()" (valueChange)="tab.set($event)" />
        }
        <nv-ejecucion-filtros
          appPageFilters
          [value]="filtros()"
          [zonas]="zonaOptions()"
          [cargandoZonas]="zonas.isPending()"
          (changed)="cambiar($event)"
        />
        <app-data-table
          [data]="ejecuciones.data()?.data ?? []"
          [columns]="columns()"
          [query]="ejecuciones"
          [getRowId]="rowId"
          tableId="tareas-ejecuciones"
          paginationMode="server"
          [totalRows]="ejecuciones.data()?.meta?.total"
          [pagination]="list.pagination()"
          (paginationChange)="list.setPagination($event)"
          [searchable]="true"
          searchMode="server"
          searchPlaceholder="Nombre de la tarea…"
          [search]="list.search()"
          (searchChange)="list.setSearch($event)"
          [sortable]="false"
          [clickableRows]="true"
          (rowClick)="elegida.set($event)"
          [exportable]="false"
          ariaLabel="Ejecuciones de tareas programadas"
          [emptyTitle]="filtrando() ? 'Nada coincide con la búsqueda' : 'Todavía no se ha ejecutado ninguna tarea'"
        >
          @if (filtrando()) {
            <app-button appEmptyActions variant="outline" (click)="list.reset()">Limpiar filtros</app-button>
          }
        </app-data-table>
        <nv-ejecucion-detalle [ejecucion]="elegida()" [zona]="zonaDe()" [open]="abierto()" (openChange)="cerrar($event)" />
      </app-page>
    }
  `,
})
export class TareaListPage {
  protected readonly puedeEjecutar = inject(Authorization).can(CRM_PERMISSION.TAREAS_EJECUTAR);
  protected readonly vistas = [
    { value: 'ejecuciones', label: 'Ejecuciones' },
    { value: 'manuales', label: 'Ejecutar ahora' },
  ] as const;
  protected readonly tab = injectUrlTab(PESTANAS);

  protected readonly list = injectUrlList({
    estado: urlEnum(ESTADOS_EJECUCION),
    zonaId: urlId(),
    desde: urlDay(),
    hasta: urlDay(),
  });
  protected readonly filtros = computed(() => {
    const v = this.list.query();
    return { estado: v.estado ?? undefined, zonaId: v.zonaId ?? undefined, desde: v.desde ?? undefined, hasta: v.hasta ?? undefined };
  });
  private readonly consulta = computed((): EjecucionesQuery => {
    const { page, limit, search, sortDir, estado, zonaId, desde, hasta } = this.list.query();
    return {
      page,
      limit,
      search: search || undefined,
      sortDir: sortDir ?? 'desc',
      estados: estado ? [estado] : undefined,
      facturacionZonaId: zonaId ?? undefined,
      desde: desde ?? undefined,
      hasta: hasta ?? undefined,
    };
  });
  protected readonly ejecuciones = injectEjecuciones(() => this.consulta());
  protected readonly filtrando = computed(() => this.list.activeFilters() > 0 || !!this.list.search());

  protected readonly zonas = injectZonasOpciones();
  protected readonly zonaOptions = computed(() => (this.zonas.data() ?? []).map((z) => ({ value: z.id, label: z.nombre })));
  private readonly nombreZona = (id: number) => this.zonaOptions().find((z) => z.value === id)?.label ?? `Zona ${id}`;
  protected readonly columns = computed(() => {
    this.zonaOptions(); // las columnas se rehacen cuando llegan las zonas
    return ejecucionColumns(this.nombreZona);
  });
  protected readonly rowId = (e: Ejecucion) => String(e.id);

  protected readonly elegida = signal<Ejecucion | null>(null);
  protected readonly abierto = computed(() => this.elegida() !== null);
  protected readonly zonaDe = computed(() => {
    const id = this.elegida()?.facturacionZonaId;
    return id ? this.nombreZona(id) : null;
  });

  protected cerrar(abierto: boolean): void {
    if (!abierto) this.elegida.set(null);
  }

  protected cambiar(cambios: object): void {
    this.list.patch(Object.fromEntries(Object.entries(cambios).map(([k, v]) => [k, v ?? null])));
  }
}
