import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { AppBadge, AppDataReady, AppDataState, AppDataTable, AppKeyValue, type AppKeyValueItem, AppSection, appColumns, dateColumn } from '@nova/app';
import { CLASIFICACION_CLIENTE, type FacturaCalificada } from '../data-access/creditos.models';
import { injectCalificacion } from '../data-access/creditos.queries';

const dias = (n: number) => `${n} ${n === 1 ? 'día' : 'días'}`;

/** Cómo ha pagado el cliente sus facturas de internet. Se pide al abrir la pestaña. */
@Component({
  selector: 'nv-calificacion-cliente',
  imports: [AppSection, AppBadge, AppKeyValue, AppDataState, AppDataReady, AppDataTable],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
  template: `
    <app-data-state [query]="q" loadingShape="block" [loadingLines]="4" [empty]="q.data()?.calificacion?.facturasEvaluadas === 0" emptyTitle="Aún no tiene facturas pagadas para evaluar">
      <ng-template appDataReady let-r>
        <div class="flex flex-col gap-4">
          <app-section title="Calificación">
            <div class="flex flex-col gap-3">
              <div class="flex flex-wrap items-center gap-2">
                <span class="font-heading text-2xl font-semibold">{{ r.calificacion.puntaje }}<span class="text-muted-foreground text-sm"> / 100</span></span>
                <app-badge [tone]="clase(r.calificacion.clasificacion).tone" [dot]="true">{{ clase(r.calificacion.clasificacion).label }}</app-badge>
              </div>
              <app-key-value [items]="datos()" />
            </div>
          </app-section>
          <app-data-table
            [data]="r.facturas"
            [columns]="columns"
            [getRowId]="rowId"
            tableId="credito-calificacion"
            ariaLabel="Facturas evaluadas"
            [sortable]="false"
            [exportable]="false"
            emptyTitle="Sin facturas evaluadas"
          />
        </div>
      </ng-template>
    </app-data-state>
  `,
})
export class CalificacionCliente {
  readonly clienteId = input.required<number>();
  /** Solo se pide cuando la pestaña está abierta. */
  readonly activa = input(true);

  protected readonly q = injectCalificacion(
    () => this.clienteId(),
    () => this.activa(),
  );
  protected readonly clase = (c: keyof typeof CLASIFICACION_CLIENTE) => CLASIFICACION_CLIENTE[c] ?? { label: c, tone: 'neutral' as const };

  protected readonly datos = computed<AppKeyValueItem[]>(() => {
    const c = this.q.data()?.calificacion;
    if (!c) return [];
    return [
      { label: 'Facturas evaluadas', value: c.facturasEvaluadas },
      { label: 'Puntualidad', value: `${c.puntualidadPct} %` },
      { label: 'Atraso promedio', value: dias(c.promedioAtrasoDias) },
      { label: 'Atraso mediano', value: dias(c.medianaAtrasoDias) },
      { label: 'A tiempo, últimos pagos', value: c.aTiempoRecientes },
    ];
  });

  protected readonly columns = (() => {
    const col = appColumns<FacturaCalificada>();
    return [
      col.accessor((f) => `#${f.facturaId}`, { id: 'factura', header: 'Factura', enableSorting: false, meta: { priority: 1 } }),
      dateColumn<FacturaCalificada>('vence', 'Vencía', (f) => f.fechaVencimiento, { sortable: false, priority: 2 }),
      dateColumn<FacturaCalificada>('pagada', 'Pagó', (f) => f.fechaPagada, { sortable: false, priority: 2 }),
      col.accessor((f) => (f.pagadaATiempo ? 'A tiempo' : 'Tarde'), { id: 'tiempo', header: 'Resultado', enableSorting: false, meta: { priority: 1 } }),
      col.accessor((f) => (f.diferenciaDias >= 0 ? `${dias(f.diferenciaDias)} antes` : `${dias(-f.diferenciaDias)} tarde`), { id: 'dif', header: 'Diferencia', enableSorting: false, meta: { priority: 3 } }),
    ];
  })();
  protected readonly rowId = (f: FacturaCalificada) => String(f.facturaId);
}
