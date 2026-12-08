import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { lucideX } from '@ng-icons/lucide';
import {
  AppCard,
  AppCellDef,
  AppDataTable,
  AppDateRange,
  type AppDateRangeValue,
  AppIconButton,
  AppStatGroup,
  type AppStatItem,
  appColumns,
  dateColumn,
  injectUrlState,
  moneyColumn,
  urlDay,
} from '@nova/app';
import { METODO_PAGO } from '@nova/core/facturacion';
import { fromDayString, toDayString } from '@nova/shared/util';
import type { PagoDeRuta } from '../data-access/rutas-cobro.models';
import { injectRutaPagos } from '../data-access/rutas-cobro.queries';
import { mes } from './ruta-textos';

const metodo = (m: string) => METODO_PAGO[m] ?? m;

const col = appColumns<PagoDeRuta>();
const COLUMNAS = [
  col.accessor((p) => p.cliente.nombreCompleto, { id: 'cliente', header: 'Cliente', meta: { priority: 1 } }),
  moneyColumn<PagoDeRuta>('monto', 'Monto', (p) => p.montoPagado, { priority: 1 }),
  dateColumn<PagoDeRuta>('fecha', 'Fecha', (p) => p.fechaPago, { priority: 2, withTime: true }),
  col.accessor((p) => metodo(p.metodoPago), { id: 'metodo', header: 'Método', meta: { priority: 2 } }),
  col.accessor((p) => p.numeroBoleta, { id: 'boleta', header: 'N.º de boleta', meta: { priority: 2 } }),
  col.accessor((p) => mes(p.periodo), { id: 'periodo', header: 'Mes pagado', enableSorting: false, meta: { priority: 3 } }),
  col.accessor((p) => p.cobrador?.nombre ?? null, { id: 'cobro', header: 'Cobró', meta: { priority: 2 } }),
];

/** Lo cobrado en la ruta, para cuadrar la caja: por días, con el total de cada método. */
@Component({
  selector: 'nv-ruta-pagos',
  imports: [AppDateRange, AppIconButton, AppCard, AppStatGroup, AppDataTable, AppCellDef],
  providers: [provideIcons({ lucideX })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-w-0 flex-col gap-3' },
  template: `
    <div class="flex max-w-sm min-w-0 items-center gap-1">
      <app-date-range class="min-w-0 flex-1" inputId="filtro-dias" placeholder="Todos los días" [value]="rango()" (valueChange)="elegir($event)" />
      @if (dias.value().desde || dias.value().hasta) {
        <app-icon-button icon="lucideX" label="Quitar las fechas" (click)="elegir(null)" />
      }
    </div>
    @if (cifras().length) {
      <app-card><app-stat-group [items]="cifras()" /></app-card>
    }
    <app-data-table
      [data]="pagos.data()?.pagos ?? []"
      [columns]="columns"
      [query]="pagos"
      [getRowId]="rowId"
      tableId="ruta-pagos"
      [clickableRows]="true"
      (rowClick)="abrir($event)"
      [exportable]="false"
      ariaLabel="Pagos de la ruta"
      [emptyTitle]="dias.value().desde ? 'No hubo cobros en esos días' : 'Todavía no se ha cobrado en esta ruta'"
    >
      <ng-template appCell="cliente" let-p><span class="font-medium break-words">{{ p.cliente.nombreCompleto }}</span></ng-template>
    </app-data-table>
  `,
})
export class RutaPagos {
  private readonly router = inject(Router);

  readonly rutaId = input.required<number>();

  protected readonly dias = injectUrlState({ desde: urlDay(), hasta: urlDay() });
  protected readonly pagos = injectRutaPagos(
    () => this.rutaId(),
    () => ({ desde: this.dias.value().desde, hasta: this.dias.value().hasta }),
  );
  protected readonly rango = computed<AppDateRangeValue>(() => {
    const desde = fromDayString(this.dias.value().desde);
    const hasta = fromDayString(this.dias.value().hasta);
    return desde && hasta ? [desde, hasta] : null;
  });

  protected readonly cifras = computed<readonly AppStatItem[]>(() => {
    const resumen = this.pagos.data()?.resumen;
    if (!resumen?.cantidad) return [];
    return [
      { label: `Total · ${resumen.cantidad} ${resumen.cantidad === 1 ? 'pago' : 'pagos'}`, value: resumen.total, format: 'money' },
      ...resumen.porMetodo.map((m) => ({ label: `${metodo(m.metodoPago)} · ${m.cantidad}`, value: m.total, format: 'money' as const })),
    ];
  });

  protected readonly columns = COLUMNAS;
  protected readonly rowId = (p: PagoDeRuta) => String(p.id);

  protected elegir(rango: AppDateRangeValue): void {
    this.dias.patch({ desde: rango ? toDayString(rango[0]) : null, hasta: rango ? toDayString(rango[1]) : null });
  }

  protected abrir(pago: PagoDeRuta): void {
    void this.router.navigate(['/facturas', pago.facturaId]);
  }
}
