import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppBadge, AppKeyValue, AppSection } from '@nova/app';
import { ESTADO_FACTURA } from '@nova/core/facturacion';
import type { FacturaDetalle } from '../data-access/facturacion.models';
import { datosCliente, datosFactura, nombreCliente, periodoTexto } from './factura-detalle-datos';

/** Columna fija del detalle: qué se cobra, cuánto falta y a quién. */
@Component({
  selector: 'nv-factura-ficha',
  imports: [AppSection, AppBadge, AppKeyValue, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-w-0 flex-col gap-4' },
  template: `
    @let f = factura();
    <app-section>
      <div class="flex flex-col gap-3">
        <div class="flex flex-wrap items-center gap-2">
          <h2 class="font-heading text-lg leading-snug font-semibold first-letter:uppercase">{{ periodo() }}</h2>
          <app-badge [tone]="estado().tone" [dot]="true">{{ estado().label }}</app-badge>
        </div>
        <app-key-value [items]="datos()" />
      </div>
    </app-section>
    <app-section>
      <div class="flex flex-col gap-3">
        <a
          class="text-primary focus-visible:ring-ring self-start rounded-sm font-semibold wrap-break-word underline-offset-4 outline-none hover:underline focus-visible:ring-2"
          [routerLink]="['/clientes', f.clienteId]"
          [queryParams]="{ tab: 'facturas' }"
        >
          {{ nombre() }}
        </a>
        <app-key-value [items]="cliente()" />
      </div>
    </app-section>
  `,
})
export class FacturaFicha {
  readonly factura = input.required<FacturaDetalle>();

  protected readonly estado = computed(() => ESTADO_FACTURA[this.factura().estadoFacturaInternet]);
  protected readonly periodo = computed(() => periodoTexto(this.factura().periodo));
  protected readonly nombre = computed(() => nombreCliente(this.factura().cliente));
  protected readonly datos = computed(() => datosFactura(this.factura()));
  protected readonly cliente = computed(() => datosCliente(this.factura()));
}
