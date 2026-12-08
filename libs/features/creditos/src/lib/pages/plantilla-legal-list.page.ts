import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { lucideCheck, lucidePencil, lucideEyeOff, lucidePlus } from '@ng-icons/lucide';
import { AppButton, AppDataTable, AppPage, type AppPageAction, AppPageFilters, AppSelect, injectUrlList, urlBoolean, urlEnum } from '@nova/app';
import { Authorization, CRM_PERMISSION } from '@nova/core/auth';
import { type PlantillaLegalResumen, type PlantillasQuery, TIPOS_PLANTILLA, TIPO_PLANTILLA } from '../data-access/creditos.models';
import { injectPlantillasLegales } from '../data-access/creditos.queries';
import { injectPlantillaAcciones } from '../ui/plantilla-legal-acciones';
import { plantillaLegalColumns } from '../ui/plantilla-legal.columns';

const LISTA = '/creditos/plantillas';

/** Los textos legales con los que se arman contratos y pagarés. Todos los roles de crédito los ven; administración los edita. */
@Component({
  selector: 'nv-plantilla-legal-list-page',
  imports: [AppPage, AppPageFilters, AppDataTable, AppButton, AppSelect],
  providers: [provideIcons({ lucideCheck, lucideEyeOff, lucidePencil, lucidePlus })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page
      title="Plantillas legales"
      backLink="/"
      [breadcrumbs]="[{ label: 'Créditos', link: '/creditos' }, { label: 'Plantillas legales' }]"
      [actions]="acciones()"
      [activeFilters]="list.activeFilters()"
    >
      <div appPageFilters class="flex flex-wrap items-end gap-2">
        <app-select class="w-44" ariaLabel="Tipo" placeholder="Todos los tipos" [options]="tipos" [value]="list.query().tipo ?? null" (valueChange)="list.patch({ tipo: $event ?? null })" />
        <app-select class="w-44" ariaLabel="Estado" placeholder="Cualquier estado" [options]="estados" [value]="estadoActual()" (valueChange)="cambiarEstado($event)" />
      </div>
      <app-data-table
        [data]="plantillas.data()?.data ?? []"
        [columns]="columns"
        [query]="plantillas"
        [getRowId]="rowId"
        tableId="creditos-plantillas"
        paginationMode="server"
        [totalRows]="plantillas.data()?.meta?.total"
        [pagination]="list.pagination()"
        (paginationChange)="list.setPagination($event)"
        [searchable]="true"
        searchMode="server"
        searchPlaceholder="Buscar por nombre…"
        [search]="list.search()"
        (searchChange)="list.setSearch($event)"
        [sortable]="false"
        [clickableRows]="true"
        (rowClick)="abrir($event)"
        [exportable]="false"
        ariaLabel="Plantillas legales"
        [emptyTitle]="filtrando() ? 'Nada coincide con la búsqueda' : 'Todavía no hay plantillas'"
      >
        @if (filtrando()) {
          <app-button appEmptyActions variant="outline" (click)="list.reset()">Limpiar filtros</app-button>
        } @else if (administra) {
          <app-button appEmptyActions leftIcon="lucidePlus" (click)="nueva()">Nueva plantilla</app-button>
        }
      </app-data-table>
    </app-page>
  `,
})
export class PlantillaLegalListPage {
  private readonly router = inject(Router);
  private readonly cambios = injectPlantillaAcciones();
  protected readonly administra = inject(Authorization).can(CRM_PERMISSION.CREDITOS_PLANTILLAS_ADMINISTRAR);

  protected readonly tipos = TIPOS_PLANTILLA.map((value) => ({ value, label: TIPO_PLANTILLA[value] }));
  protected readonly estados = [
    { value: 'activas', label: 'Activas' },
    { value: 'inactivas', label: 'Inactivas' },
  ];
  protected readonly list = injectUrlList({ tipo: urlEnum(TIPOS_PLANTILLA), activa: urlBoolean() });
  protected readonly estadoActual = computed(() => {
    const a = this.list.query().activa;
    return a === null || a === undefined ? null : a ? 'activas' : 'inactivas';
  });
  private readonly consulta = computed((): PlantillasQuery => {
    const { page, limit, search, sortDir, tipo, activa } = this.list.query();
    return { page, limit, search: search || undefined, sortDir: sortDir ?? undefined, tipo: tipo ?? undefined, activa: activa ?? undefined };
  });
  protected readonly plantillas = injectPlantillasLegales(() => this.consulta());
  protected readonly filtrando = computed(() => this.list.activeFilters() > 0 || !!this.list.search());

  protected readonly rowId = (p: PlantillaLegalResumen) => String(p.id);
  protected readonly columns = plantillaLegalColumns(
    this.administra
      ? (p) => [
          { label: 'Editar', icon: 'lucidePencil', run: () => this.abrir(p) },
          p.activa
            ? { label: 'Desactivar', icon: 'lucideEyeOff', run: () => void this.cambios.activar(p, false) }
            : { label: 'Activar', icon: 'lucideCheck', run: () => void this.cambios.activar(p, true) },
        ]
      : null,
  );
  protected readonly acciones = computed<readonly AppPageAction[]>(() => [
    { label: 'Nueva plantilla', icon: 'lucidePlus', primary: true, hidden: !this.administra, run: () => this.nueva() },
  ]);

  protected cambiarEstado(valor: string | null): void {
    this.list.patch({ activa: valor === null ? null : valor === 'activas' });
  }

  protected nueva(): void {
    void this.router.navigate([LISTA, 'nueva']);
  }

  protected abrir(p: PlantillaLegalResumen): void {
    void this.router.navigate([LISTA, p.id]);
  }
}
