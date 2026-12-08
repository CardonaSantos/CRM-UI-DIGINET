import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { Factura } from '../data-access/facturacion.models';

/** El nombre del cliente con su teléfono e IP, que es por lo que se le reconoce. */
@Component({
  selector: 'nv-factura-cliente',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-w-0 flex-col' },
  template: `
    <span class="font-medium">{{ factura().cliente.nombre }}</span>
    @if (detalle()) {
      <span class="text-muted-foreground text-xs tabular-nums">{{ detalle() }}</span>
    }
  `,
})
export class FacturaCliente {
  readonly factura = input.required<Factura>();
  protected readonly detalle = computed(() => [this.factura().cliente.telefono, this.factura().direccionIp].filter(Boolean).join(' · '));
}
