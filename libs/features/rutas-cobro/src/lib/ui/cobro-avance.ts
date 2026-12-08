import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { AppProgress, formatMoney } from '@nova/app';
import type { Ruta } from '../data-access/rutas-cobro.models';
import { cuantosClientes } from './ruta-textos';

/** Cuánto va de la ruta, de un vistazo en la calle: los totales son los del servidor. */
@Component({
  selector: 'nv-cobro-avance',
  imports: [AppProgress],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-w-0 flex-col gap-2' },
  template: `
    @let t = ruta().totales;
    <app-progress [value]="porcentaje()" [label]="'Cobrados ' + t.clientesCobrados + ' de ' + clientes(t.clientes)" />
    <dl class="grid grid-cols-2 gap-2">
      <div class="min-w-0">
        <dt class="text-muted-foreground text-xs">Por cobrar</dt>
        <dd class="font-heading text-lg font-semibold tabular-nums">{{ dinero(t.porCobrar) }}</dd>
      </div>
      <div class="min-w-0 text-end">
        <dt class="text-muted-foreground text-xs">Cobrado</dt>
        <dd class="font-heading text-lg font-semibold tabular-nums">{{ dinero(t.cobrado) }}</dd>
      </div>
    </dl>
  `,
})
export class CobroAvance {
  readonly ruta = input.required<Ruta>();
  protected readonly dinero = formatMoney;
  protected readonly clientes = cuantosClientes;
  protected readonly porcentaje = computed(() => {
    const { clientes, clientesCobrados } = this.ruta().totales;
    return clientes ? Math.round((clientesCobrados / clientes) * 100) : 0;
  });
}
