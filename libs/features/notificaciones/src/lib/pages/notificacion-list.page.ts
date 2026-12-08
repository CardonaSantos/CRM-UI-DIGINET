import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { lucideCheck, lucideExternalLink, lucideTrash2 } from '@ng-icons/lucide';
import {
  AppButton,
  AppConfirm,
  AppDataTable,
  AppPage,
  AppPageFilters,
  AppPageTabs,
  AppSegmented,
  type AppPageAction,
  injectUrlList,
  urlBoolean,
  urlDay,
  urlEnum,
} from '@nova/app';
import {
  CATEGORIAS_NOTIFICACION,
  type Notificacion,
  type NotificacionesQuery,
  SEVERIDADES_NOTIFICACION,
  injectDescartarNotificacion,
  injectDescartarTodas,
  injectLeerNotificacion,
  injectLeerTodas,
  injectNotificaciones,
  rutaDeNotificacion,
} from '@nova/core/notificaciones';
import { NotificacionFiltrosForm } from '../ui/notificacion-filtros';
import { notificacionColumns } from '../ui/notificacion.columns';

const VISTAS = [
  { value: 'todas', label: 'Todas' },
  { value: 'sin-leer', label: 'Sin leer' },
] as const;

/** Todo lo que el servidor te ha avisado. */
@Component({
  selector: 'nv-notificacion-list-page',
  imports: [AppPage, AppPageFilters, AppPageTabs, AppSegmented, AppDataTable, AppButton, NotificacionFiltrosForm],
  providers: [provideIcons({ lucideCheck, lucideExternalLink, lucideTrash2 })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page
      title="Notificaciones"
      backLink="/"
      [breadcrumbs]="[{ label: 'Notificaciones' }]"
      [activeFilters]="filtrosActivos()"
      [actions]="acciones()"
    >
      <app-segmented
        appPageTabs
        ariaLabel="Qué notificaciones ver"
        [options]="vistas"
        [value]="list.query().noLeidas ? 'sin-leer' : 'todas'"
        (valueChange)="list.patch({ noLeidas: $event === 'sin-leer' ? true : null })"
      />
      <nv-notificacion-filtros appPageFilters [value]="filtros()" (changed)="cambiar($event)" />
      <app-data-table
        [data]="notificaciones.data()?.data ?? []"
        [columns]="columns"
        [query]="notificaciones"
        [getRowId]="rowId"
        tableId="notificaciones"
        paginationMode="server"
        [totalRows]="notificaciones.data()?.meta?.total"
        [pagination]="list.pagination()"
        (paginationChange)="list.setPagination($event)"
        [searchable]="true"
        searchMode="server"
        searchPlaceholder="Título o mensaje…"
        [search]="list.search()"
        (searchChange)="list.setSearch($event)"
        [sortable]="false"
        [clickableRows]="true"
        (rowClick)="abrir($event)"
        [exportable]="false"
        ariaLabel="Notificaciones"
        [emptyTitle]="filtrando() ? 'Nada coincide con la búsqueda' : 'No tienes notificaciones'"
      >
        @if (filtrando()) {
          <app-button appEmptyActions variant="outline" (click)="list.reset()">Limpiar filtros</app-button>
        }
      </app-data-table>
    </app-page>
  `,
})
export class NotificacionListPage {
  private readonly router = inject(Router);
  private readonly confirm = inject(AppConfirm);
  private readonly leer = injectLeerNotificacion();
  private readonly leerTodas = injectLeerTodas();
  private readonly descartar = injectDescartarNotificacion();
  private readonly descartarTodas = injectDescartarTodas();

  protected readonly vistas = VISTAS;
  protected readonly list = injectUrlList({
    categoria: urlEnum(CATEGORIAS_NOTIFICACION),
    severidad: urlEnum(SEVERIDADES_NOTIFICACION),
    desde: urlDay(),
    hasta: urlDay(),
    noLeidas: urlBoolean(),
  });
  protected readonly filtros = computed(() => {
    const v = this.list.query();
    return {
      categoria: v.categoria ?? undefined,
      severidad: v.severidad ?? undefined,
      desde: v.desde ?? undefined,
      hasta: v.hasta ?? undefined,
    };
  });
  private readonly consulta = computed((): NotificacionesQuery => {
    const { page, limit, search, sortDir, categoria, severidad, desde, hasta, noLeidas } = this.list.query();
    return {
      page,
      limit,
      search: search || undefined,
      sortDir: sortDir ?? 'desc',
      categorias: categoria ? [categoria] : undefined,
      severidades: severidad ? [severidad] : undefined,
      desde: desde ?? undefined,
      hasta: hasta ?? undefined,
      noLeidas: noLeidas ? true : undefined,
    };
  });
  protected readonly notificaciones = injectNotificaciones(() => this.consulta());
  protected readonly filtrando = computed(() => this.list.activeFilters() > 0 || !!this.list.search());
  protected readonly filtrosActivos = computed(() => this.list.activeFilters());

  protected readonly acciones = computed((): AppPageAction[] => [
    { label: 'Marcar todas como leídas', icon: 'lucideCheck', variant: 'outline', run: () => void this.marcarTodas() },
    { label: 'Descartar todas', icon: 'lucideTrash2', variant: 'danger', tone: 'danger', run: () => void this.quitarTodas() },
  ]);

  protected readonly columns = notificacionColumns({
    abrir: (n) => this.ir(n),
    leer: (n) => this.leer.mutate(n.id),
    descartar: (n) => void this.quitar(n),
  });
  protected readonly rowId = (n: Notificacion) => String(n.id);

  protected cambiar(cambios: object): void {
    this.list.patch(Object.fromEntries(Object.entries(cambios).map(([k, v]) => [k, v ?? null])));
  }

  /** Abrir es leer: marca la notificación y, si sabemos adónde lleva, va. */
  protected abrir(n: Notificacion): void {
    if (!n.leida) this.leer.mutate(n.id);
    this.ir(n);
  }

  private ir(n: Notificacion): void {
    const ruta = rutaDeNotificacion(n);
    if (ruta) void this.router.navigateByUrl(ruta);
  }

  private async marcarTodas(): Promise<void> {
    const ok = await this.confirm.ask({ title: '¿Marcar todas como leídas?', description: 'Se marcan todas las de tu bandeja, no solo las de esta página.', confirmLabel: 'Marcar todas' });
    if (ok) await this.leerTodas.mutateAsync();
  }

  private async quitar(n: Notificacion): Promise<void> {
    const ok = await this.confirm.ask({ title: '¿Descartar la notificación?', description: n.titulo ?? n.mensaje, confirmLabel: 'Descartar', tone: 'danger' });
    if (ok) await this.descartar.mutateAsync(n.id);
  }

  private async quitarTodas(): Promise<void> {
    const ok = await this.confirm.ask({ title: '¿Descartar todas las notificaciones?', description: 'Se quitan de tu bandeja todas, no solo las de esta página. No se pueden recuperar.', confirmLabel: 'Descartar todas', tone: 'danger' });
    if (ok) await this.descartarTodas.mutateAsync();
  }
}
