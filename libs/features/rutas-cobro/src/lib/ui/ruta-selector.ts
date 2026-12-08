import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideListPlus, lucideSlidersHorizontal } from '@ng-icons/lucide';
import {
  AppButton,
  AppCellDef,
  AppConfirm,
  AppDataTable,
  AppToast,
  Breakpoints,
  type RowSelectionState,
  appColumns,
  formatNumber,
  injectUrlList,
  moneyColumn,
  numberColumn,
  statusColumn,
  urlEnum,
  urlIds,
} from '@nova/app';
import { ESTADOS_CLIENTE, ESTADOS_COBRANZA, ESTADO_COBRANZA } from '@nova/core/catalogs';
import type { ClienteParaRuta, ClientesParaRutaQuery } from '../data-access/rutas-cobro.models';
import { injectClientesParaRuta, injectTodosParaRuta } from '../data-access/rutas-cobro.queries';
import { type Orden, RutaFiltros } from './ruta-filtros';
import { type Seleccion, elegidoDeBusqueda, nombreDe } from './ruta-seleccion';

const col = appColumns<ClienteParaRuta>();
const COLUMNAS = [
  col.accessor((c) => nombreDe(c), { id: 'cliente', header: 'Cliente', meta: { priority: 1 } }),
  statusColumn<ClienteParaRuta>('cobranza', 'Cobranza', (c) => c.estadoCobranza, ESTADO_COBRANZA),
  numberColumn<ClienteParaRuta>('facturas', 'Facturas', (c) => c.facturasPendientes, { priority: 3 }),
  moneyColumn<ClienteParaRuta>('saldo', 'Debe', (c) => c.saldoPendiente, { priority: 2 }),
];

/** A partir de aquí, agregar todo de una vez se confirma. */
const MUCHOS = 100;

/**
 * Buscar clientes y marcarlos para la ruta: se pulsa la fila o su casilla, o se agrega todo lo que coincide.
 * Búsqueda, filtros y página van en la URL; lo elegido, en `seleccion`.
 */
@Component({
  selector: 'nv-ruta-selector',
  imports: [AppDataTable, AppCellDef, AppButton, RutaFiltros],
  providers: [provideIcons({ lucideListPlus, lucideSlidersHorizontal })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-w-0 flex-col gap-3' },
  template: `
    @if (movil()) {
      <app-button variant="outline" leftIcon="lucideSlidersHorizontal" (click)="abiertos.set(!abiertos())">
        {{ abiertos() ? 'Ocultar filtros' : 'Filtros y orden' }}{{ list.activeFilters() ? ' (' + list.activeFilters() + ')' : '' }}
      </app-button>
    }
    @if (!movil() || abiertos()) {
      <nv-ruta-filtros [value]="list.query()" [orden]="orden()" (changed)="list.patch($event)" (ordenar)="ordenar($event)" />
    }
    <div class="flex flex-wrap items-center justify-between gap-2">
      <p class="text-muted-foreground text-sm" aria-live="polite">{{ cuantos() }}</p>
      <div class="flex flex-wrap gap-2">
        @if (filtrando()) {
          <app-button variant="ghost" size="sm" (click)="list.reset()">Limpiar filtros</app-button>
        }
        <app-button variant="outline" size="sm" leftIcon="lucideListPlus" [disabled]="!total()" [loading]="todos.isPending()" (click)="agregarTodos()">
          {{ total() ? 'Agregar los ' + numero(total()) : 'Agregar todos' }}
        </app-button>
      </div>
    </div>
    <app-data-table
      [data]="clientes.data()?.data ?? []"
      [columns]="columns"
      [query]="clientes"
      [getRowId]="rowId"
      tableId="ruta-selector"
      paginationMode="server"
      [totalRows]="total()"
      [pagination]="list.pagination()"
      (paginationChange)="list.setPagination($event)"
      [pageSizes]="[25, 50, 100]"
      [searchable]="true"
      searchMode="server"
      searchPlaceholder="Buscar cliente por nombre, teléfono o dirección…"
      [search]="list.search()"
      (searchChange)="list.setSearch($event)"
      [sortable]="false"
      [selectable]="true"
      [bulkBar]="false"
      [rowLabel]="etiqueta"
      [rowSelection]="marcadas()"
      (rowSelectionChange)="sincronizar($event)"
      [clickableRows]="true"
      (rowClick)="alternar($event)"
      [exportable]="false"
      ariaLabel="Clientes disponibles"
      [emptyTitle]="filtrando() ? 'Nada coincide con la búsqueda' : 'Todavía no hay clientes'"
    >
      <ng-template appCell="cliente" let-c>
        <span class="flex min-w-0 flex-col">
          <span class="font-medium break-words">{{ etiqueta(c) }}</span>
          <span class="text-muted-foreground text-xs font-normal break-words">{{ detalle(c) }}</span>
        </span>
      </ng-template>
    </app-data-table>
  `,
})
export class RutaSelector {
  private readonly confirm = inject(AppConfirm);
  private readonly toast = inject(AppToast);
  protected readonly movil = inject(Breakpoints).isMobile;

  readonly seleccion = input.required<Seleccion>();

  protected readonly list = injectUrlList(
    { zonaIds: urlIds(), sectorIds: urlIds(), estado: urlEnum(ESTADOS_CLIENTE), estadoCobranza: urlEnum(ESTADOS_COBRANZA) },
    { pageSize: 25 },
  );
  private readonly consulta = computed((): ClientesParaRutaQuery => {
    const { page, limit, search, sortBy, sortDir, zonaIds, sectorIds, estado, estadoCobranza } = this.list.query();
    return { page, limit, search: search || undefined, sortBy: sortBy || undefined, sortDir: sortDir ?? undefined, zonaIds, sectorIds, estado, estadoCobranza };
  });
  protected readonly clientes = injectClientesParaRuta(() => this.consulta());
  protected readonly todos = injectTodosParaRuta();

  protected readonly abiertos = signal(false);
  protected readonly total = computed(() => this.clientes.data()?.meta.total ?? 0);
  protected readonly filtrando = computed(() => this.list.activeFilters() > 0 || !!this.list.search());
  protected readonly cuantos = computed(() => {
    if (!this.clientes.data()) return 'Buscando clientes…';
    return `${formatNumber(this.total())} ${this.total() === 1 ? 'cliente' : 'clientes'}${this.filtrando() ? ' con estos filtros' : ''}`;
  });
  protected readonly orden = computed((): Orden => {
    const { sortBy, sortDir } = this.list.query();
    return `${sortBy === 'saldo' ? 'saldo' : 'nombre'}-${sortDir === 'desc' ? 'desc' : 'asc'}`;
  });
  protected readonly marcadas = computed<RowSelectionState>(() => Object.fromEntries(this.seleccion().ids().map((id) => [String(id), true])));

  protected readonly columns = COLUMNAS;
  protected readonly numero = formatNumber;
  protected readonly rowId = (c: ClienteParaRuta) => String(c.id);
  protected readonly etiqueta = nombreDe;
  protected readonly detalle = (c: ClienteParaRuta) => [c.facturacionZona?.nombre, c.sector?.nombre, c.direccion].filter(Boolean).join(' · ');

  protected ordenar(orden: Orden): void {
    const [id, direccion] = orden.split('-');
    this.list.setSorting(orden === 'nombre-asc' ? [] : [{ id, desc: direccion === 'desc' }]);
  }

  protected alternar(cliente: ClienteParaRuta): void {
    const seleccion = this.seleccion();
    if (seleccion.tiene(cliente.id)) seleccion.quitar([cliente.id]);
    else seleccion.agregar([elegidoDeBusqueda(cliente)]);
  }

  /** La tabla solo conoce la página a la vista: lo elegido en otras no se toca. */
  protected sincronizar(estado: RowSelectionState): void {
    const pagina = this.clientes.data()?.data ?? [];
    const seleccion = this.seleccion();
    seleccion.agregar(pagina.filter((c) => estado[c.id]).map(elegidoDeBusqueda));
    seleccion.quitar(pagina.filter((c) => !estado[c.id]).map((c) => c.id));
  }

  protected async agregarTodos(): Promise<void> {
    const cuantos = this.total();
    if (cuantos > MUCHOS) {
      const seguro = await this.confirm.ask({
        title: `¿Agregar ${formatNumber(cuantos)} clientes a la ruta?`,
        description: this.filtrando() ? 'Todos los que coinciden con la búsqueda y los filtros.' : 'Son todos los clientes: puedes acotar por zona o sector antes.',
        confirmLabel: 'Agregar clientes',
      });
      if (!seguro) return;
    }
    try {
      const encontrados = await this.todos.mutateAsync(this.consulta());
      const antes = this.seleccion().ids().length;
      this.seleccion().agregar(encontrados.map(elegidoDeBusqueda));
      const nuevos = this.seleccion().ids().length - antes;
      this.toast.success(nuevos ? `${formatNumber(nuevos)} ${nuevos === 1 ? 'cliente agregado' : 'clientes agregados'}` : 'Ya estaban todos en la ruta');
    } catch {
      return; // el aviso ya salió
    }
  }
}
