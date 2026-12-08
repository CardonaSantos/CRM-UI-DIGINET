import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideBanknote, lucideClock, lucideUsers } from '@ng-icons/lucide';
import { AppBadge, AppGrid, AppStatCard } from '@nova/app';
import { ESTADO_RUTA, type Ruta } from '../data-access/rutas-cobro.models';
import { RutaCobrador } from './ruta-celdas';

/** Quién la lleva, en qué está y cuánto va: los totales son los del servidor. */
@Component({
  selector: 'nv-ruta-resumen',
  imports: [AppGrid, AppStatCard, AppBadge, RutaCobrador],
  providers: [provideIcons({ lucideBanknote, lucideClock, lucideUsers })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-w-0 flex-col gap-3' },
  template: `
    @let r = ruta();
    <div class="bg-card flex flex-col gap-1.5 rounded-xl border p-3 text-sm shadow-xs">
      <div class="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <h2 class="font-heading text-base font-semibold break-words">{{ r.nombre }}</h2>
        <app-badge [tone]="estados[r.estado].tone">{{ estados[r.estado].label }}</app-badge>
        <nv-ruta-cobrador class="sm:ml-auto" [cobrador]="r.cobrador" />
      </div>
      @if (r.observaciones) {
        <p class="text-muted-foreground whitespace-pre-line break-words">{{ r.observaciones }}</p>
      }
    </div>
    <app-grid [cols]="{ base: 1, sm: 3 }" gap="sm">
      <app-stat-card
        [compact]="true"
        title="Cobrado"
        icon="lucideBanknote"
        tone="success"
        format="money"
        [value]="r.totales.cobrado"
        hint="pagos registrados en la ruta"
      />
      <app-stat-card
        [compact]="true"
        title="Por cobrar"
        icon="lucideClock"
        tone="warning"
        format="money"
        [value]="r.totales.porCobrar"
        [hint]="r.totales.facturasPendientes + (r.totales.facturasPendientes === 1 ? ' factura pendiente' : ' facturas pendientes')"
      />
      <app-stat-card
        [compact]="true"
        title="Clientes cobrados"
        icon="lucideUsers"
        tone="info"
        [value]="r.totales.clientesCobrados"
        [hint]="'de ' + r.totales.clientes + ' en la ruta'"
      />
    </app-grid>
  `,
})
export class RutaResumen {
  readonly ruta = input.required<Ruta>();
  protected readonly estados = ESTADO_RUTA;
}
