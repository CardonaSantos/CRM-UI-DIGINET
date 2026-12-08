import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideMapPin, lucidePencil, lucideTrash2 } from '@ng-icons/lucide';
import {
  AppButton,
  AppCellDef,
  AppConfirm,
  AppCrudPage,
  type AppMenuItem,
  AppPageFilters,
  AppToast,
  injectUrlList,
  urlId,
} from '@nova/app';
import { SECTOR_ORDEN, type Sector, type SectoresQuery } from '../data-access/sectores.models';
import { injectEliminarSector, injectSectoresList } from '../data-access/sectores.queries';
import { sectorColumns } from '../ui/sector.columns';
import { SectorDialog } from '../ui/sector-dialog';
import { SectorFiltros } from '../ui/sector-filtros';

@Component({
  selector: 'nv-sector-list-page',
  imports: [AppCrudPage, AppCellDef, AppPageFilters, AppButton, SectorFiltros, SectorDialog],
  providers: [provideIcons({ lucideMapPin, lucidePencil, lucideTrash2 })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-crud-page
      title="Sectores"
      backLink="/"
      [breadcrumbs]="[{ label: 'Sectores' }]"
      createLabel="Nuevo sector"
      [activeFilters]="list.activeFilters()"
      [data]="sectores.data()?.data ?? []"
      [columns]="columns"
      [query]="sectores"
      [getRowId]="rowId"
      tableId="sectores"
      [serverSide]="true"
      [totalRows]="sectores.data()?.meta?.total"
      [pagination]="list.pagination()"
      (paginationChange)="list.setPagination($event)"
      [search]="list.search()"
      (searchChange)="list.setSearch($event)"
      searchPlaceholder="Buscar por nombre…"
      [sorting]="orden()"
      (sortingChange)="list.setSorting($event)"
      [exportable]="false"
      [clickableRows]="true"
      (rowClick)="abrir($event)"
      (create)="abrir(null)"
      [emptyTitle]="filtrando() ? 'Nada coincide con la búsqueda' : 'Todavía no hay sectores'"
    >
      <nv-sectores-filtros
        appPageFilters
        [departamentoId]="list.query().departamentoId"
        [municipioId]="list.query().municipioId"
        (changed)="list.patch($event)"
      />
      <ng-template appCell="nombre" let-row>
        <span class="flex min-w-0 flex-col">
          <span class="font-medium">{{ row.nombre }}</span>
          @if (row.descripcion) {
            <span class="text-muted-foreground line-clamp-1 text-xs font-normal">{{ row.descripcion }}</span>
          }
        </span>
      </ng-template>
      @if (filtrando()) {
        <app-button appEmptyActions variant="outline" (click)="list.reset()">Limpiar filtros</app-button>
      } @else {
        <app-button appEmptyActions leftIcon="lucidePlus" (click)="abrir(null)">Nuevo sector</app-button>
      }
      <nv-sector-dialog [sector]="editando()" [(open)]="dialogo" />
    </app-crud-page>
  `,
})
export class SectorListPage {
  private readonly confirm = inject(AppConfirm);
  private readonly toast = inject(AppToast);
  private readonly eliminar = injectEliminarSector();

  protected readonly list = injectUrlList({ departamentoId: urlId(), municipioId: urlId() });

  /** Sin orden en la URL, por nombre (el servidor por defecto ordena por id). */
  private readonly consulta = computed<SectoresQuery>(() => {
    const q = this.list.query();
    const sortBy = SECTOR_ORDEN.find((o) => o === q.sortBy);
    return { ...q, sortBy: sortBy ?? 'nombre', sortDir: sortBy ? (q.sortDir ?? 'asc') : 'asc' };
  });
  protected readonly sectores = injectSectoresList(() => this.consulta());
  protected readonly orden = computed(() => [
    { id: this.consulta().sortBy as string, desc: this.consulta().sortDir === 'desc' },
  ]);
  protected readonly filtrando = computed(() => this.list.activeFilters() > 0 || !!this.list.search());

  protected readonly dialogo = signal(false);
  protected readonly editando = signal<Sector | null>(null);

  protected readonly rowId = (s: Sector) => String(s.id);
  protected readonly columns = sectorColumns((sector) => this.acciones(sector));

  protected abrir(sector: Sector | null): void {
    this.editando.set(sector);
    this.dialogo.set(true);
  }

  private acciones(sector: Sector): readonly AppMenuItem[] {
    return [
      { label: 'Editar', icon: 'lucidePencil', run: () => this.abrir(sector) },
      {
        label: 'Eliminar',
        icon: 'lucideTrash2',
        tone: 'danger',
        disabled: !sector.eliminable,
        hint: sector.eliminable ? undefined : sector.clientes ? 'Tiene clientes' : 'Tiene clientes eliminados',
        run: () => void this.confirmarEliminar(sector),
      },
    ];
  }

  private async confirmarEliminar(sector: Sector): Promise<void> {
    const ok = await this.confirm.ask({
      title: `¿Eliminar el sector ${sector.nombre}?`,
      description: `${sector.municipio.nombre}, ${sector.departamento.nombre}`,
      confirmLabel: 'Eliminar sector',
      tone: 'danger',
    });
    if (!ok) return;
    const quedaVacia = this.sectores.data()?.data.length === 1;
    try {
      await this.eliminar.mutateAsync(sector.id);
    } catch {
      return; // El toast del servidor ya salió.
    }
    this.toast.success('Sector eliminado');
    const { pageIndex, pageSize } = this.list.pagination();
    if (quedaVacia && pageIndex > 0) this.list.setPagination({ pageIndex: pageIndex - 1, pageSize });
  }
}
