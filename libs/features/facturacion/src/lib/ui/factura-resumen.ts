import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideBanknote, lucideCircleCheck, lucideClock, lucideReceipt } from '@ng-icons/lucide';
import { AppGrid, AppStatCard } from '@nova/app';
import type { ResumenFacturas } from '../data-access/facturacion.models';

/** Dinero y cantidad de facturas, tal como los calcula el servidor con los filtros vigentes. */
@Component({
  selector: 'nv-factura-resumen',
  imports: [AppGrid, AppStatCard],
  providers: [provideIcons({ lucideBanknote, lucideCircleCheck, lucideClock, lucideReceipt })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-grid [cols]="resumen()?.pagosFiltrados ? { base: 1, sm: 2, xl: 4 } : { base: 1, sm: 3 }" gap="sm">
      <app-stat-card
        [compact]="true"
        title="Facturado"
        icon="lucideReceipt"
        format="money"
        [loading]="cargando()"
        [value]="resumen()?.montoFacturado ?? null"
        [hint]="cuantas(resumen()?.facturadas, 'sin anuladas')"
      />
      <app-stat-card
        [compact]="true"
        title="Cobrado"
        icon="lucideCircleCheck"
        tone="success"
        format="money"
        [loading]="cargando()"
        [value]="resumen()?.montoCobrado ?? null"
        [hint]="cuantas(resumen()?.cobradas, 'pagadas por completo')"
      />
      <app-stat-card
        [compact]="true"
        title="Por cobrar"
        icon="lucideClock"
        tone="warning"
        format="money"
        [loading]="cargando()"
        [value]="resumen()?.montoPorCobrar ?? null"
        [hint]="cuantas(resumen()?.porCobrar, 'con saldo')"
      />
      @if (resumen()?.pagosFiltrados; as pagos) {
        <app-stat-card
          [compact]="true"
          title="Pagos filtrados"
          icon="lucideBanknote"
          tone="info"
          format="money"
          [value]="pagos.monto"
          [hint]="pagos.cantidad + (pagos.cantidad === 1 ? ' pago' : ' pagos') + ' · quién y fechas elegidos'"
        />
      }
    </app-grid>
  `,
})
export class FacturaResumen {
  readonly resumen = input<ResumenFacturas | undefined>();
  readonly cargando = input(false);

  protected cuantas(n: number | undefined, detalle: string): string | undefined {
    return n === undefined ? undefined : `${n} ${n === 1 ? 'factura' : 'facturas'} · ${detalle}`;
  }
}
