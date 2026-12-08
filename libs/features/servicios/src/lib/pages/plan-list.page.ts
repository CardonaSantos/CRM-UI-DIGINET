import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { lucideBan, lucideCircleCheck, lucidePencil, lucideTrash2 } from '@ng-icons/lucide';
import { AppButton, AppCellDef, AppCrudPage, AppPageFilters, AppSelect, injectUrlList, urlEnum } from '@nova/app';
import { ESTADOS_SERVICIO, type PlanInternet, type PlanesQuery } from '../data-access/servicios.models';
import { injectActualizarPlan, injectEliminarPlan, injectPlanesList } from '../data-access/servicios.queries';
import { accionesCatalogo, catalogoConsulta, injectOperacionesCatalogo } from '../ui/catalogo-lista';
import { OPCIONES_FILTRO_ESTADO } from '../ui/estado-opciones';
import { planColumns } from '../ui/plan.columns';

@Component({
  selector: 'nv-plan-list-page',
  imports: [AppCrudPage, AppCellDef, AppPageFilters, AppButton, AppSelect],
  providers: [provideIcons({ lucideBan, lucideCircleCheck, lucidePencil, lucideTrash2 })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-crud-page
      title="Servicio principal"
      backLink="/"
      [breadcrumbs]="[{ label: 'Servicios' }, { label: 'Servicio principal' }]"
      createLabel="Nuevo plan"
      [activeFilters]="list.activeFilters()"
      [data]="planes.data()?.data ?? []"
      [columns]="columns"
      [query]="planes"
      [getRowId]="rowId"
      tableId="servicios-planes"
      [serverSide]="true"
      [totalRows]="planes.data()?.meta?.total"
      [pagination]="list.pagination()"
      (paginationChange)="list.setPagination($event)"
      [search]="list.search()"
      (searchChange)="list.setSearch($event)"
      searchPlaceholder="Buscar por nombre o velocidad…"
      [sorting]="vista.orden()"
      (sortingChange)="list.setSorting($event)"
      [exportable]="false"
      [clickableRows]="true"
      (rowClick)="editar($event)"
      (create)="nuevo()"
      [emptyTitle]="vista.filtrando() ? 'Nada coincide con la búsqueda' : 'Todavía no hay planes'"
    >
      <app-select
        appPageFilters
        class="md:w-48"
        inputId="filtro-estado"
        placeholder="Estado"
        [options]="estados"
        [value]="list.query().estado"
        (valueChange)="list.patch({ estado: $event })"
      />
      <ng-template appCell="nombre" let-row>
        <span class="font-medium">{{ row.nombre }}</span>
      </ng-template>
      @if (vista.filtrando()) {
        <app-button appEmptyActions variant="outline" (click)="list.reset()">Limpiar filtros</app-button>
      } @else {
        <app-button appEmptyActions leftIcon="lucidePlus" (click)="nuevo()">Nuevo plan</app-button>
      }
    </app-crud-page>
  `,
})
export class PlanListPage {
  private readonly router = inject(Router);
  private readonly actualizar = injectActualizarPlan();
  private readonly eliminar = injectEliminarPlan();
  private readonly operaciones = injectOperacionesCatalogo({ articulo: 'el plan', nombre: 'Plan' });

  protected readonly estados = OPCIONES_FILTRO_ESTADO;
  protected readonly list = injectUrlList({ estado: urlEnum(ESTADOS_SERVICIO) });
  protected readonly vista = catalogoConsulta(this.list);
  private readonly consulta = computed<PlanesQuery>(() => {
    const { estado } = this.list.query();
    return { ...this.vista.base(), estados: estado ? [estado] : undefined };
  });
  protected readonly planes = injectPlanesList(() => this.consulta());

  protected readonly rowId = (p: PlanInternet) => String(p.id);
  protected readonly columns = planColumns((plan) =>
    accionesCatalogo(plan, plan.clientes ? 'Tiene clientes' : 'Ya se usó', {
      editar: () => this.editar(plan),
      cambiarEstado: () =>
        void this.operaciones.cambiarEstado(plan, (estado) =>
          this.actualizar.mutateAsync({ id: plan.id, cambios: { estado } }),
        ),
      eliminar: () =>
        void this.operaciones.eliminar(
          plan,
          () => this.eliminar.mutateAsync(plan.id),
          this.list,
          this.planes.data()?.data.length ?? 0,
        ),
    }),
  );

  protected nuevo(): void {
    void this.router.navigate(['/servicios/internet/nuevo']);
  }

  protected editar(plan: PlanInternet): void {
    void this.router.navigate(['/servicios/internet', plan.id, 'editar']);
  }
}
