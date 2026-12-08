import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { Router } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { lucideBan, lucideEye, lucidePencil, lucidePlus } from '@ng-icons/lucide';
import { AppButton, AppCellDef, AppDataTable, AppSegmented } from '@nova/app';
import type { MetaTicket } from '../data-access/soporte-metas.models';
import { injectMetasContadores, injectMetasList } from '../data-access/soporte-metas.queries';
import { injectCancelacionDeMeta } from './meta-cancelacion';
import { MetaCeldaAvance, MetaCeldaPeriodo, MetaCeldaTecnico } from './meta-celdas';
import { type ListaDeMetas, SIN_FILTROS, type VistaEstado, consultaContadores, consultaMetas, estadoOpciones, estadoVacio } from './meta-lista';
import { metaColumns } from './meta.columns';

/** La lista de metas por estado. Los filtros viven en la barra de la página. */
@Component({
  selector: 'nv-metas-panel',
  imports: [AppSegmented, AppDataTable, AppCellDef, AppButton, MetaCeldaTecnico, MetaCeldaPeriodo, MetaCeldaAvance],
  providers: [provideIcons({ lucideBan, lucideEye, lucidePencil, lucidePlus })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-w-0 flex-col gap-3' },
  template: `
    <app-segmented ariaLabel="Estado de las metas" [options]="vistas()" [value]="vista()" (valueChange)="cambiar($event)" />
    <app-data-table
      [data]="metas.data()?.data ?? []"
      [columns]="columns"
      [query]="metas"
      [getRowId]="rowId"
      tableId="soporte-metas"
      paginationMode="server"
      [totalRows]="metas.data()?.meta?.total"
      [pagination]="list().pagination()"
      (paginationChange)="list().setPagination($event)"
      [searchable]="true"
      searchMode="server"
      searchPlaceholder="Buscar por técnico o nombre de la meta…"
      [search]="list().search()"
      (searchChange)="list().setSearch($event)"
      sortingMode="server"
      [sorting]="list().sorting()"
      (sortingChange)="list().setSorting($event)"
      ariaLabel="Metas de soporte"
      [emptyTitle]="filtrando() ? 'Nada coincide con la búsqueda' : vacio()"
      [clickableRows]="true"
      (rowClick)="abrir($event)"
    >
      <ng-template appCell="tecnico" let-m><nv-meta-celda-tecnico [meta]="m" /></ng-template>
      <ng-template appCell="fechaInicio" let-m><nv-meta-celda-periodo [meta]="m" /></ng-template>
      <ng-template appCell="avance" let-m><nv-meta-celda-avance [meta]="m" /></ng-template>
      @if (filtrando()) {
        <app-button appEmptyActions variant="outline" (click)="limpiar()">Limpiar filtros</app-button>
      } @else {
        <app-button appEmptyActions leftIcon="lucidePlus" (click)="nueva.emit()">Nueva meta</app-button>
      }
    </app-data-table>
  `,
})
export class MetasPanel {
  private readonly router = inject(Router);
  private readonly cancelacion = injectCancelacionDeMeta();

  readonly list = input.required<ListaDeMetas>();
  readonly nueva = output<void>();

  private readonly consulta = computed(() => consultaMetas(this.list().query()));
  protected readonly metas = injectMetasList(() => this.consulta());
  private readonly contadores = injectMetasContadores(() => consultaContadores(this.consulta()));

  protected readonly vistas = computed(() => estadoOpciones(this.contadores.data()));
  protected readonly vista = computed((): VistaEstado => this.list().query().estado ?? 'TODAS');
  /** La pestaña es una vista, no un filtro: no cuenta ni se limpia. */
  protected readonly filtrando = computed(
    () => this.list().activeFilters() - (this.list().query().estado ? 1 : 0) > 0 || !!this.list().search(),
  );
  protected readonly vacio = computed(() => estadoVacio(this.vista()));

  protected readonly rowId = (m: MetaTicket) => String(m.id);
  protected readonly columns = metaColumns((meta) => {
    const cancelada = meta.estado === 'CANCELADA';
    return [
      { label: cancelada ? 'Ver' : 'Editar', icon: cancelada ? 'lucideEye' : 'lucidePencil', run: () => this.abrir(meta) },
      { label: 'Cancelar meta', icon: 'lucideBan', tone: 'danger', hidden: cancelada, run: () => void this.cancelacion.pedir(meta) },
    ];
  });

  protected cambiar(vista: VistaEstado): void {
    this.list().patch({ estado: vista === 'TODAS' ? null : vista });
  }

  protected limpiar(): void {
    this.list().patch(SIN_FILTROS);
    this.list().setSearch('');
  }

  protected abrir(meta: MetaTicket): void {
    void this.router.navigate(['/soporte/metas', meta.id, 'editar']);
  }
}
