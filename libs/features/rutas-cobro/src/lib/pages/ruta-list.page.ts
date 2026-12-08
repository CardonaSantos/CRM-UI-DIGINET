import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { lucideDownload, lucideEye, lucideLock, lucideLockOpen, lucidePencil, lucidePlus, lucideTrash2 } from '@ng-icons/lucide';
import { AppButton, AppCellDef, AppCombobox, AppDataTable, AppPage, type AppPageAction, AppPageFilters, AppSegmented, injectUrlList, urlEnum, urlId } from '@nova/app';
import { injectUsuariosOpciones } from '@nova/core/catalogs';
import { injectInvalidateOn } from '@nova/core/realtime';
import { ESTADOS_ABIERTA, ESTADOS_CERRADA, type Ruta, type RutasQuery, estaAbierta } from '../data-access/rutas-cobro.models';
import { injectExportarRuta, injectRutasContadores, injectRutasList, rutasCobroKeys } from '../data-access/rutas-cobro.queries';
import { injectRutaAcciones } from '../ui/ruta-acciones';
import { RutaCeldaAvance, RutaCeldaNombre, RutaCobrador } from '../ui/ruta-celdas';
import { rutaColumns } from '../ui/ruta.columns';

type Vista = 'abiertas' | 'cerradas' | 'todas';

const ESTADOS_DE: Record<Vista, RutasQuery['estados']> = { abiertas: ESTADOS_ABIERTA, cerradas: ESTADOS_CERRADA, todas: undefined };

const VACIO: Record<Vista, string> = { abiertas: 'No hay rutas abiertas', cerradas: 'No hay rutas cerradas', todas: 'Todavía no hay rutas' };

/** Las rutas de cobro con lo que falta y lo cobrado en cada una. */
@Component({
  selector: 'nv-ruta-list-page',
  imports: [AppPage, AppPageFilters, AppCombobox, AppSegmented, AppDataTable, AppCellDef, AppButton, RutaCeldaNombre, RutaCobrador, RutaCeldaAvance],
  providers: [provideIcons({ lucideDownload, lucideEye, lucideLock, lucideLockOpen, lucidePencil, lucidePlus, lucideTrash2 })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page title="Rutas de cobro" backLink="/" [breadcrumbs]="[{ label: 'Rutas de cobro' }]" [actions]="nueva" [activeFilters]="list.query().cobradorId ? 1 : 0">
      <app-combobox
        appPageFilters
        class="md:w-64"
        inputId="filtro-cobrador"
        placeholder="Cobrador"
        [options]="cobradores()"
        [loading]="usuarios.isLoading()"
        [value]="list.query().cobradorId ?? null"
        (valueChange)="list.patch({ cobradorId: $event })"
      />
      <app-segmented ariaLabel="Estado de las rutas" [options]="vistas()" [value]="vista()" (valueChange)="cambiarVista($event)" />
      <app-data-table
        [data]="rutas.data()?.data ?? []"
        [columns]="columns"
        [query]="rutas"
        [getRowId]="rowId"
        tableId="rutas-cobro"
        paginationMode="server"
        [totalRows]="rutas.data()?.meta?.total"
        [pagination]="list.pagination()"
        (paginationChange)="list.setPagination($event)"
        [searchable]="true"
        searchMode="server"
        searchPlaceholder="Buscar por nombre de la ruta…"
        [search]="list.search()"
        (searchChange)="list.setSearch($event)"
        sortingMode="server"
        [sorting]="list.sorting()"
        (sortingChange)="list.setSorting($event)"
        [clickableRows]="true"
        (rowClick)="abrir($event)"
        [exportable]="false"
        ariaLabel="Rutas de cobro"
        [emptyTitle]="filtrando() ? 'Nada coincide con la búsqueda' : vacio()"
      >
        <ng-template appCell="nombre" let-r><nv-ruta-celda-nombre [ruta]="r" /></ng-template>
        <ng-template appCell="cobrador" let-r><nv-ruta-cobrador [cobrador]="r.cobrador" /></ng-template>
        <ng-template appCell="avance" let-r><nv-ruta-celda-avance [ruta]="r" /></ng-template>
        @if (filtrando()) {
          <app-button appEmptyActions variant="outline" (click)="limpiar()">Limpiar filtros</app-button>
        } @else {
          <app-button appEmptyActions (click)="nueva[0].run()">Nueva ruta</app-button>
        }
      </app-data-table>
    </app-page>
  `,
})
export class RutaListPage {
  private readonly router = inject(Router);
  private readonly acciones = injectRutaAcciones();
  private readonly exportar = injectExportarRuta();

  /** Sin `vista` en la URL se ven las abiertas. */
  protected readonly list = injectUrlList({ vista: urlEnum(['cerradas', 'todas'] as const), cobradorId: urlId() });
  protected readonly vista = computed((): Vista => this.list.query().vista ?? 'abiertas');

  private readonly consulta = computed((): RutasQuery => {
    const { page, limit, search, cobradorId, sortBy, sortDir } = this.list.query();
    return { page, limit, cobradorId, sortBy, sortDir: sortDir ?? undefined, search: search || undefined, estados: ESTADOS_DE[this.vista()] };
  });
  protected readonly rutas = injectRutasList(() => this.consulta());
  private readonly contadores = injectRutasContadores(() => ({ search: this.consulta().search, cobradorId: this.consulta().cobradorId }));

  protected readonly usuarios = injectUsuariosOpciones();
  protected readonly cobradores = computed(() => (this.usuarios.data() ?? []).map((u) => ({ value: u.id, label: u.nombre })));

  protected readonly vistas = computed(() => {
    const total = this.contadores.data();
    return [
      { value: 'abiertas' as const, label: 'Abiertas', badge: total?.abiertas },
      { value: 'cerradas' as const, label: 'Cerradas', badge: total?.cerradas },
      { value: 'todas' as const, label: 'Todas', badge: total?.todas },
    ];
  });
  protected readonly filtrando = computed(() => !!this.list.query().cobradorId || !!this.list.search());
  protected readonly vacio = computed(() => VACIO[this.vista()]);

  protected readonly nueva: readonly AppPageAction[] = [{ label: 'Nueva ruta', icon: 'lucidePlus', primary: true, run: () => void this.router.navigate(['/rutas-cobro', 'nuevo']) }];
  protected readonly rowId = (r: Ruta) => String(r.id);
  protected readonly columns = rutaColumns((ruta) => {
    const abierta = estaAbierta(ruta.estado);
    return [
      { label: 'Ver ruta', icon: 'lucideEye', run: () => this.abrir(ruta) },
      { label: 'Editar', icon: 'lucidePencil', run: () => void this.router.navigate(['/rutas-cobro', ruta.id, 'editar']) },
      { label: 'Descargar Excel', icon: 'lucideDownload', run: () => this.exportar.mutate(ruta.id) },
      { label: 'Cerrar ruta', icon: 'lucideLock', hidden: !abierta, run: () => void this.acciones.cambiarEstado(ruta, true) },
      { label: 'Reabrir ruta', icon: 'lucideLockOpen', hidden: abierta, run: () => void this.acciones.cambiarEstado(ruta, false) },
      { label: 'Eliminar', icon: 'lucideTrash2', tone: 'danger', run: () => void this.acciones.eliminar(ruta) },
    ];
  });

  constructor() {
    injectInvalidateOn(['ruta-cobro:cambiada', 'facturacion:cambiada'], [rutasCobroKeys.all]);
  }

  protected cambiarVista(vista: Vista): void {
    this.list.patch({ vista: vista === 'abiertas' ? null : vista });
  }

  protected limpiar(): void {
    this.list.patch({ cobradorId: null });
    this.list.setSearch('');
  }

  protected abrir(ruta: Ruta): void {
    void this.router.navigate(['/rutas-cobro', ruta.id]);
  }
}
