import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { lucidePlus } from '@ng-icons/lucide';
import { AppButton, AppDataTable, AppPage, type AppPageAction, AppPageFilters, AppSegmented, injectUrlList, urlEnum, urlId } from '@nova/app';
import { BUSQUEDA_CUENTA_MAXIMA, type CuentaFila, type CuentasFiltros, type CuentasQuery, ESTADOS_CUENTA, ORIGENES_CUENTA } from '../data-access/cuentas.models';
import { injectCuentasContadores, injectCuentasList } from '../data-access/cuentas.queries';
import { type VistaCuentas, vistasCuentas } from '../ui/cuenta-datos';
import { CuentaFiltros } from '../ui/cuenta-filtros';
import { cuentaColumns } from '../ui/cuenta.columns';

/** Las cuentas PPPoE y en qué está cada una. */
@Component({
  selector: 'nv-cuenta-list-page',
  imports: [AppPage, AppPageFilters, AppSegmented, AppDataTable, AppButton, CuentaFiltros],
  providers: [provideIcons({ lucidePlus })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page title="Cuentas PPPoE" backLink="/" [breadcrumbs]="[{ label: 'PPPoE' }, { label: 'Cuentas' }]" [activeFilters]="filtrosActivos()" [actions]="acciones">
      <nv-cuenta-filtros appPageFilters [value]="filtros()" (changed)="list.patch($event)" />
      <app-segmented ariaLabel="Estado de las cuentas" [options]="vistas()" [value]="vista()" (valueChange)="cambiarVista($event)" />
      <app-data-table
        [data]="cuentas.data()?.data ?? []"
        [columns]="columns"
        [query]="cuentas"
        [getRowId]="rowId"
        tableId="pppoe-cuentas"
        paginationMode="server"
        [totalRows]="cuentas.data()?.meta?.total"
        [pagination]="list.pagination()"
        (paginationChange)="list.setPagination($event)"
        [searchable]="true"
        searchMode="server"
        searchPlaceholder="Buscar cliente, usuario o teléfono…"
        [search]="list.search()"
        (searchChange)="list.setSearch($event)"
        [sortable]="false"
        [clickableRows]="true"
        (rowClick)="abrir($event)"
        [exportable]="false"
        ariaLabel="Cuentas PPPoE"
        [emptyTitle]="filtrando() ? 'Nada coincide con la búsqueda' : 'Todavía no hay cuentas PPPoE'"
      >
        @if (filtrando()) {
          <app-button appEmptyActions variant="outline" (click)="list.reset()">Limpiar filtros</app-button>
        } @else {
          <app-button appEmptyActions leftIcon="lucidePlus" (click)="nueva()">Nueva cuenta</app-button>
        }
      </app-data-table>
    </app-page>
  `,
})
export class CuentaListPage {
  private readonly router = inject(Router);
  protected readonly acciones: readonly AppPageAction[] = [{ label: 'Nueva cuenta', icon: 'lucidePlus', primary: true, run: () => this.nueva() }];

  protected readonly list = injectUrlList({ estadoCuenta: urlEnum(ESTADOS_CUENTA), mikrotikRouterId: urlId(), servicioInternetId: urlId(), origen: urlEnum(ORIGENES_CUENTA) });

  protected readonly filtros = computed((): CuentasFiltros => {
    const { search, estadoCuenta, mikrotikRouterId, servicioInternetId, origen } = this.list.query();
    return { search: search.slice(0, BUSQUEDA_CUENTA_MAXIMA) || undefined, estadoCuenta, mikrotikRouterId, servicioInternetId, origen };
  });
  private readonly consulta = computed((): CuentasQuery => {
    const { page, limit } = this.list.query();
    return { page, limit, ...this.filtros() };
  });
  protected readonly cuentas = injectCuentasList(() => this.consulta());
  protected readonly contadores = injectCuentasContadores(() => ({ ...this.filtros(), estadoCuenta: undefined }));

  protected readonly vista = computed((): VistaCuentas => this.list.query().estadoCuenta ?? 'todas');
  protected readonly vistas = computed(() => vistasCuentas(this.contadores.data()));
  protected readonly filtrosActivos = computed(() => {
    const { estadoCuenta, mikrotikRouterId, servicioInternetId, origen } = this.list.query();
    return [estadoCuenta, mikrotikRouterId, servicioInternetId, origen].filter((v) => v !== null && v !== undefined).length;
  });
  protected readonly filtrando = computed(() => this.filtrosActivos() > 0 || !!this.list.search());

  protected readonly columns = cuentaColumns();
  protected readonly rowId = (c: CuentaFila) => String(c.cuentaPppoeId);

  protected cambiarVista(vista: VistaCuentas): void {
    this.list.patch({ estadoCuenta: vista === 'todas' ? null : vista });
  }

  protected nueva(): void {
    void this.router.navigate(['/pppoe/cuentas/nueva']);
  }

  protected abrir(c: CuentaFila): void {
    void this.router.navigate(['/pppoe/cuentas', c.cuentaPppoeId]);
  }
}
