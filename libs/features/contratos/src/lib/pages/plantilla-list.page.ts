import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { Router } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { lucideCopy, lucidePencil, lucideTrash2 } from '@ng-icons/lucide';
import { AppButton, AppCrudPage, injectUrlList } from '@nova/app';
import { Authorization, CRM_PERMISSION } from '@nova/core/auth';
import {
  PLANTILLA_ORDEN,
  type PlantillaResumen,
  type PlantillasQuery,
} from '../data-access/contratos.models';
import { injectPlantillas } from '../data-access/contratos.queries';
import { injectEliminacion } from '../ui/plantilla-eliminar';
import { plantillaColumns } from '../ui/plantilla.columns';

const LISTA = '/contratos/plantillas';

@Component({
  selector: 'nv-plantilla-list-page',
  imports: [AppCrudPage, AppButton],
  providers: [provideIcons({ lucideCopy, lucidePencil, lucideTrash2 })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-crud-page
      title="Plantillas de contrato"
      backLink="/"
      [breadcrumbs]="[{ label: 'Plantillas de contrato' }]"
      createLabel="Nueva plantilla"
      [canCreate]="administra"
      [data]="plantillas.data()?.data ?? []"
      [columns]="columns"
      [query]="plantillas"
      [getRowId]="rowId"
      tableId="contrato-plantillas"
      [serverSide]="true"
      [totalRows]="plantillas.data()?.meta?.total"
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
      (create)="nueva()"
      [emptyTitle]="
        list.search()
          ? 'Nada coincide con la búsqueda'
          : 'Todavía no hay plantillas'
      "
    >
      @if (list.search()) {
        <app-button appEmptyActions variant="outline" (click)="list.reset()"
          >Limpiar filtros</app-button
        >
      } @else if (administra) {
        <app-button appEmptyActions leftIcon="lucidePlus" (click)="nueva()"
          >Nueva plantilla</app-button
        >
      }
    </app-crud-page>
  `,
})
export class PlantillaListPage {
  private readonly router = inject(Router);
  private readonly eliminacion = injectEliminacion();
  protected readonly administra = inject(Authorization).can(
    CRM_PERMISSION.PLANTILLAS_CONTRATO_ADMINISTRAR,
  );

  protected readonly list = injectUrlList({});
  /** Sin orden en la URL, por nombre. Un `sortBy` que el servidor no admite se ignora. */
  private readonly consulta = computed<PlantillasQuery>(() => {
    const q = this.list.query();
    const sortBy = PLANTILLA_ORDEN.find((o) => o === q.sortBy);
    return {
      page: q.page,
      limit: q.limit,
      search: q.search,
      sortBy: sortBy ?? 'nombre',
      sortDir: sortBy ? (q.sortDir ?? 'asc') : 'asc',
    };
  });
  protected readonly plantillas = injectPlantillas(() => this.consulta());
  protected readonly orden = computed(() => [
    {
      id: this.consulta().sortBy as string,
      desc: this.consulta().sortDir === 'desc',
    },
  ]);

  protected readonly rowId = (p: PlantillaResumen) => String(p.id);
  protected readonly columns = plantillaColumns(
    this.administra
      ? (p) => [
          {
            label: 'Editar',
            icon: 'lucidePencil',
            run: () => void this.router.navigate([LISTA, p.id, 'editar']),
          },
          {
            label: 'Duplicar',
            icon: 'lucideCopy',
            run: () => this.nueva(p.id),
          },
          {
            label: 'Eliminar',
            icon: 'lucideTrash2',
            tone: 'danger',
            separatorBefore: true,
            run: () => void this.eliminacion.eliminar(p),
          },
        ]
      : null,
  );

  protected nueva(copiar?: number): void {
    void this.router.navigate([LISTA, 'nueva'], { queryParams: { copiar } });
  }

  protected abrir(p: PlantillaResumen): void {
    void this.router.navigate([LISTA, p.id]);
  }
}
