import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { lucideBan, lucideCircleCheck, lucidePencil, lucideTrash2 } from '@ng-icons/lucide';
import {
  AppButton,
  AppCellDef,
  AppCombobox,
  AppCrudPage,
  AppPageFilters,
  AppSelect,
  injectUrlList,
  urlEnum,
  urlId,
} from '@nova/app';
import { ESTADOS_SERVICIO, type ServicioAdicional, type ServiciosQuery } from '../data-access/servicios.models';
import {
  injectActualizarServicio,
  injectEliminarServicio,
  injectServiciosList,
  injectTiposServicio,
} from '../data-access/servicios.queries';
import { accionesCatalogo, catalogoConsulta, injectOperacionesCatalogo } from '../ui/catalogo-lista';
import { OPCIONES_FILTRO_ESTADO } from '../ui/estado-opciones';
import { servicioColumns } from '../ui/servicio.columns';

@Component({
  selector: 'nv-servicio-list-page',
  imports: [AppCrudPage, AppCellDef, AppPageFilters, AppButton, AppSelect, AppCombobox],
  providers: [provideIcons({ lucideBan, lucideCircleCheck, lucidePencil, lucideTrash2 })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-crud-page
      title="Servicios adicionales"
      backLink="/"
      [breadcrumbs]="[{ label: 'Servicios' }, { label: 'Servicios adicionales' }]"
      createLabel="Nuevo servicio"
      [activeFilters]="list.activeFilters()"
      [data]="servicios.data()?.data ?? []"
      [columns]="columns"
      [query]="servicios"
      [getRowId]="rowId"
      tableId="servicios-adicionales"
      [serverSide]="true"
      [totalRows]="servicios.data()?.meta?.total"
      [pagination]="list.pagination()"
      (paginationChange)="list.setPagination($event)"
      [search]="list.search()"
      (searchChange)="list.setSearch($event)"
      searchPlaceholder="Buscar por nombre…"
      [sorting]="vista.orden()"
      (sortingChange)="list.setSorting($event)"
      [exportable]="false"
      [clickableRows]="true"
      (rowClick)="editar($event)"
      (create)="nuevo()"
      [emptyTitle]="vista.filtrando() ? 'Nada coincide con la búsqueda' : 'Todavía no hay servicios adicionales'"
    >
      <div appPageFilters class="flex flex-col gap-3 md:flex-row">
        <app-select
          class="md:w-48"
          inputId="filtro-estado"
          placeholder="Estado"
          [options]="estados"
          [value]="list.query().estado"
          (valueChange)="list.patch({ estado: $event })"
        />
        <app-combobox
          class="md:w-52"
          inputId="filtro-tipo"
          placeholder="Tipo"
          [options]="tipoOpciones()"
          [loading]="tipos.isLoading()"
          [value]="list.query().tipoServicioId"
          (valueChange)="list.patch({ tipoServicioId: $event })"
        />
      </div>
      <ng-template appCell="nombre" let-row>
        <span class="flex min-w-0 flex-col">
          <span class="font-medium">{{ row.nombre }}</span>
          @if (row.descripcion) {
            <span class="text-muted-foreground line-clamp-1 text-xs font-normal">{{ row.descripcion }}</span>
          }
        </span>
      </ng-template>
      @if (vista.filtrando()) {
        <app-button appEmptyActions variant="outline" (click)="list.reset()">Limpiar filtros</app-button>
      } @else {
        <app-button appEmptyActions leftIcon="lucidePlus" (click)="nuevo()">Nuevo servicio</app-button>
      }
    </app-crud-page>
  `,
})
export class ServicioListPage {
  private readonly router = inject(Router);
  private readonly actualizar = injectActualizarServicio();
  private readonly eliminar = injectEliminarServicio();
  private readonly operaciones = injectOperacionesCatalogo({ articulo: 'el servicio', nombre: 'Servicio' });

  protected readonly estados = OPCIONES_FILTRO_ESTADO;
  protected readonly list = injectUrlList({ estado: urlEnum(ESTADOS_SERVICIO), tipoServicioId: urlId() });
  protected readonly vista = catalogoConsulta(this.list);
  private readonly consulta = computed<ServiciosQuery>(() => {
    const { estado, tipoServicioId } = this.list.query();
    return { ...this.vista.base(), estados: estado ? [estado] : undefined, tipoServicioId };
  });
  protected readonly servicios = injectServiciosList(() => this.consulta());
  protected readonly tipos = injectTiposServicio();
  protected readonly tipoOpciones = computed(() => (this.tipos.data() ?? []).map((t) => ({ value: t.id, label: t.nombre })));

  protected readonly rowId = (s: ServicioAdicional) => String(s.id);
  protected readonly columns = servicioColumns((servicio) =>
    accionesCatalogo(servicio, servicio.clientes ? 'Tiene clientes' : 'Está en facturas', {
      editar: () => this.editar(servicio),
      cambiarEstado: () =>
        void this.operaciones.cambiarEstado(servicio, (estado) =>
          this.actualizar.mutateAsync({ id: servicio.id, cambios: { estado } }),
        ),
      eliminar: () =>
        void this.operaciones.eliminar(
          servicio,
          () => this.eliminar.mutateAsync(servicio.id),
          this.list,
          this.servicios.data()?.data.length ?? 0,
        ),
    }),
  );

  protected nuevo(): void {
    void this.router.navigate(['/servicios/adicionales/nuevo']);
  }

  protected editar(servicio: ServicioAdicional): void {
    void this.router.navigate(['/servicios/adicionales', servicio.id, 'editar']);
  }
}
