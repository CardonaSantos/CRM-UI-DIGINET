import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { AppCellDef, AppDataTable, type AppQueryLike, appColumns, formatNumber, numberColumn } from '@nova/app';
import type { MetricaTecnico } from '@nova/core/tickets';
import { CeldaTecnico } from './meta-celdas';

const col = appColumns<MetricaTecnico>();

const COLUMNAS = [
  col.accessor((m) => m.tecnico.nombre, { id: 'tecnico', header: 'Técnico', meta: { priority: 1 } }),
  numberColumn<MetricaTecnico>('resueltos', 'Resueltos', (m) => m.resueltos),
  numberColumn<MetricaTecnico>('pendientes', 'Pendientes', (m) => m.pendientes),
  numberColumn<MetricaTecnico>('totalTickets', 'Total', (m) => m.totalTickets),
  numberColumn<MetricaTecnico>('tasaResolucion', 'Tasa', (m) => m.tasaResolucion),
  numberColumn<MetricaTecnico>('horasPromedio', 'Horas promedio', (m) => m.horasPromedio),
  numberColumn<MetricaTecnico>('resueltosPorDia', 'Por día', (m) => m.resueltosPorDia, { priority: 3 }),
  numberColumn<MetricaTecnico>('proyeccion', 'Proyección', (m) => m.proyeccion),
];

/** Una fila por técnico, en el orden del servidor: de quien más resolvió a quien menos. */
@Component({
  selector: 'nv-rendimiento-tabla',
  imports: [AppDataTable, AppCellDef, CeldaTecnico],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
  template: `
    <app-data-table
      [data]="filas()"
      [columns]="columnas"
      [query]="query()"
      [getRowId]="rowId"
      tableId="soporte-rendimiento"
      ariaLabel="Rendimiento por técnico"
      emptyTitle="Sin técnicos en el mes"
    >
      <ng-template appCell="tecnico" let-m><nv-meta-tecnico [tecnico]="m.tecnico" /></ng-template>
      <ng-template appCell="tasaResolucion" let-m><span class="tabular-nums">{{ numero(m.tasaResolucion) }}%</span></ng-template>
      <ng-template appCell="horasPromedio" let-m><span class="tabular-nums">{{ horas(m.horasPromedio) }}</span></ng-template>
      <ng-template appCell="resueltosPorDia" let-m><span class="tabular-nums">{{ m.resueltosPorDia }}</span></ng-template>
    </app-data-table>
  `,
})
export class RendimientoTabla {
  readonly filas = input.required<MetricaTecnico[]>();
  readonly query = input.required<AppQueryLike>();

  protected readonly columnas = COLUMNAS;
  protected readonly rowId = (m: MetricaTecnico) => String(m.tecnico.id);
  protected readonly numero = formatNumber;
  /** `null`: no resolvió ninguno, no hay promedio. */
  protected readonly horas = (h: number | null) => (h === null ? '—' : `${h} h`);
}
