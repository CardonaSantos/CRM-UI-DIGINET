import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { lucidePencil, lucideScissors, lucideTrash2 } from '@ng-icons/lucide';
import { AppButton, AppCellDef, AppConfirm, AppCrudPage, AppToast, injectUrlList, type AppMenuItem } from '@nova/app';
import { Authorization, CRM_PERMISSION } from '@nova/core/auth';
import { ZONA_ORDEN, type ZonaFacturacion, type ZonasQuery } from '../data-access/zonas.models';
import { injectEliminarZona, injectZonasList } from '../data-access/zonas.queries';
import { zonaColumns } from '../ui/zona.columns';

const BASE = '/facturacion-zona';

@Component({
  selector: 'nv-zona-list-page',
  imports: [AppCrudPage, AppCellDef, AppButton],
  providers: [provideIcons({ lucidePencil, lucideScissors, lucideTrash2 })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-crud-page
      title="Facturación por zona"
      backLink="/"
      [breadcrumbs]="[{ label: 'Facturación por zona' }]"
      createLabel="Nueva zona"
      [data]="zonas.data()?.data ?? []"
      [columns]="columns"
      [query]="zonas"
      [getRowId]="rowId"
      tableId="zonas-facturacion"
      [serverSide]="true"
      [totalRows]="zonas.data()?.meta?.total"
      [pagination]="list.pagination()"
      (paginationChange)="list.setPagination($event)"
      [search]="list.search()"
      (searchChange)="list.setSearch($event)"
      searchPlaceholder="Buscar por nombre…"
      [sorting]="orden()"
      (sortingChange)="list.setSorting($event)"
      [exportable]="false"
      [clickableRows]="true"
      (rowClick)="editar($event)"
      (create)="nueva()"
      [emptyTitle]="list.search() ? 'Nada coincide con la búsqueda' : 'Todavía no hay zonas'"
    >
      <ng-template appCell="nombre" let-row>
        <!-- Hay zonas anteriores con el nombre vacío: sin esto la fila queda en blanco. -->
        <span class="font-medium">{{ row.nombre || 'Sin nombre' }}</span>
      </ng-template>
      @if (list.search()) {
        <app-button appEmptyActions variant="outline" (click)="list.reset()">Limpiar búsqueda</app-button>
      } @else {
        <app-button appEmptyActions leftIcon="lucidePlus" (click)="nueva()">Nueva zona</app-button>
      }
    </app-crud-page>
  `,
})
export class ZonaListPage {
  private readonly router = inject(Router);
  private readonly confirm = inject(AppConfirm);
  private readonly toast = inject(AppToast);
  private readonly authz = inject(Authorization);
  private readonly eliminar = injectEliminarZona();

  protected readonly list = injectUrlList({});

  /** Sin orden en la URL, por nombre. Un `sortBy` que el servidor no admite se ignora. */
  private readonly consulta = computed<ZonasQuery>(() => {
    const q = this.list.query();
    const sortBy = ZONA_ORDEN.find((o) => o === q.sortBy);
    return {
      page: q.page,
      limit: q.limit,
      search: q.search,
      sortBy: sortBy ?? 'nombre',
      sortDir: sortBy ? (q.sortDir ?? 'asc') : 'asc',
    };
  });
  protected readonly orden = computed(() => [
    { id: this.consulta().sortBy as string, desc: this.consulta().sortDir === 'desc' },
  ]);
  protected readonly zonas = injectZonasList(() => this.consulta());

  protected readonly rowId = (z: ZonaFacturacion) => String(z.id);
  protected readonly columns = zonaColumns((zona) => this.acciones(zona));

  /** Menú "⋯". Con clientes o facturas no se elimina, y se dice por qué. */
  private acciones(zona: ZonaFacturacion): readonly AppMenuItem[] {
    // El servidor no envía `eliminable`: también rechaza por clientes ya eliminados, que aquí no se cuentan.
    const enUso = zona.clientesCount > 0 || zona.facturasCount > 0;
    return [
      { label: 'Editar', icon: 'lucidePencil', run: () => this.editar(zona) },
      {
        label: 'Configurar corte',
        icon: 'lucideScissors',
        hidden: !this.authz.can(CRM_PERMISSION.FACTURACION_ZONA_CORTE),
        run: () => void this.router.navigate([BASE, zona.id, 'corte']),
      },
      {
        label: 'Eliminar',
        icon: 'lucideTrash2',
        tone: 'danger',
        disabled: enUso,
        hint: enUso ? 'Tiene clientes o facturas' : undefined,
        run: () => void this.borrar(zona),
      },
    ];
  }

  protected nueva(): void {
    void this.router.navigate([BASE, 'nueva']);
  }

  protected editar(zona: ZonaFacturacion): void {
    void this.router.navigate([BASE, zona.id, 'editar']);
  }

  private async borrar(zona: ZonaFacturacion): Promise<void> {
    const ok = await this.confirm.ask({
      title: `¿Eliminar la zona ${zona.nombre}?`,
      description: 'No tiene clientes ni facturas: deja de existir en las listas.',
      confirmLabel: 'Eliminar zona',
      tone: 'danger',
    });
    if (!ok) return;
    const filas = this.zonas.data()?.data.length ?? 0;
    try {
      await this.eliminar.mutateAsync(zona.id);
    } catch {
      // El toast con el motivo ya salió.
      return;
    }
    this.toast.success('Zona eliminada');
    const { pageIndex, pageSize } = this.list.pagination();
    if (filas === 1 && pageIndex > 0) this.list.setPagination({ pageIndex: pageIndex - 1, pageSize });
  }
}
