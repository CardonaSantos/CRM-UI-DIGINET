import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { Router } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import {
  lucidePencil,
  lucidePowerOff,
  lucideRotateCcw,
  lucideRouter,
} from '@ng-icons/lucide';
import { AppButton, AppCrudPage, injectUrlList } from '@nova/app';
import type { RouterMikrotik } from '../data-access/routers.models';
import { injectRouters } from '../data-access/routers.queries';
import { injectCambioEstado } from '../ui/router-estado';
import { routerColumns } from '../ui/router.columns';

const LISTA = '/red/routers';

/** Son pocos: se traen todos y se buscan aquí mismo. */
@Component({
  selector: 'nv-router-list-page',
  imports: [AppCrudPage, AppButton],
  providers: [
    provideIcons({
      lucidePencil,
      lucidePowerOff,
      lucideRotateCcw,
      lucideRouter,
    }),
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-crud-page
      title="Routers MikroTik"
      backLink="/"
      [breadcrumbs]="[{ label: 'Red' }, { label: 'Routers MikroTik' }]"
      createLabel="Nuevo router"
      [data]="routers.data() ?? []"
      [columns]="columns"
      [query]="routers"
      [getRowId]="rowId"
      tableId="red-routers"
      [pagination]="list.pagination()"
      (paginationChange)="list.setPagination($event)"
      [search]="list.search()"
      (searchChange)="list.setSearch($event)"
      searchPlaceholder="Buscar por nombre, host o usuario…"
      [exportable]="false"
      [clickableRows]="true"
      (rowClick)="editar($event)"
      (create)="nuevo()"
      [emptyTitle]="
        filtrando() ? 'Nada coincide con la búsqueda' : 'Todavía no hay routers'
      "
    >
      @if (filtrando()) {
        <app-button appEmptyActions variant="outline" (click)="list.reset()"
          >Limpiar filtros</app-button
        >
      } @else {
        <app-button appEmptyActions leftIcon="lucidePlus" (click)="nuevo()"
          >Nuevo router</app-button
        >
      }
    </app-crud-page>
  `,
})
export class RouterListPage {
  private readonly router = inject(Router);
  private readonly estado = injectCambioEstado();

  protected readonly list = injectUrlList({});
  protected readonly routers = injectRouters();
  protected readonly filtrando = computed(() => !!this.list.search());
  protected readonly rowId = (r: RouterMikrotik) => String(r.id);

  protected readonly columns = routerColumns((r) => [
    {
      label: 'Editar',
      icon: 'lucidePencil',
      disabled: !r.activo,
      hint: r.activo ? undefined : 'Reactívalo primero',
      run: () => this.editar(r),
    },
    {
      label: 'Ver sus cuentas PPPoE',
      icon: 'lucideRouter',
      run: () =>
        void this.router.navigate(['/pppoe/cuentas'], {
          queryParams: { mikrotikRouterId: r.id },
        }),
    },
    {
      label: 'Retirar',
      icon: 'lucidePowerOff',
      tone: 'danger',
      hidden: !r.activo,
      separatorBefore: true,
      run: () => void this.estado.retirar(r),
    },
    {
      label: 'Reactivar',
      icon: 'lucideRotateCcw',
      hidden: r.activo,
      separatorBefore: true,
      run: () => void this.estado.reactivar(r),
    },
  ]);

  protected nuevo(): void {
    void this.router.navigate([LISTA, 'nuevo']);
  }

  /** Uno retirado abre igual: ahí se explica y se puede reactivar. */
  protected editar(r: RouterMikrotik): void {
    void this.router.navigate([LISTA, r.id, 'editar']);
  }
}
