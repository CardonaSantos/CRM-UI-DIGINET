import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { AppAvatar, AppBadge, AppKeyValue, type AppKeyValueItem, AppSection, AppStack, formatMoney } from '@nova/app';
import { type ClienteFicha, ESTADO_CLIENTE, ESTADO_COBRANZA } from '../data-access/clientes.models';
import { nombreFicha } from './cliente-ficha-datos';

/** Columna izquierda de la ficha: quién es, cómo está y cuánto debe. Siempre visible, en cualquier pestaña. */
@Component({
  selector: 'nv-cliente-ficha-resumen',
  imports: [AppSection, AppStack, AppAvatar, AppBadge, AppKeyValue],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-section>
      <app-stack gap="sm">
        <div class="flex items-center gap-3">
          <app-avatar [name]="nombre()" />
          <div class="flex min-w-0 flex-col">
            <span class="font-semibold break-words">{{ nombre() }}</span>
            <span class="text-muted-foreground text-xs tabular-nums">Cliente #{{ cliente().id }}</span>
          </div>
        </div>
        <div class="flex flex-wrap gap-2">
          <app-badge [tone]="estado().tone" [dot]="true">{{ estado().label }}</app-badge>
          <app-badge [tone]="cobranza().tone" [dot]="true">{{ cobranza().label }}</app-badge>
        </div>
        <app-key-value [items]="cifras()" [columns]="1" />
      </app-stack>
    </app-section>
  `,
})
export class ClienteFichaResumen {
  readonly cliente = input.required<ClienteFicha>();

  protected readonly nombre = computed(() => nombreFicha(this.cliente()));
  protected readonly estado = computed(() => ESTADO_CLIENTE[this.cliente().estadoCliente]);
  protected readonly cobranza = computed(() => ESTADO_COBRANZA[this.cliente().estadoCobranza]);
  protected readonly cifras = computed<AppKeyValueItem[]>(() => {
    const c = this.cliente();
    return [
      { label: 'Teléfono', value: c.telefono },
      { label: 'Plan', value: c.servicio ? `${c.servicio.nombre} · ${formatMoney(c.servicio.precio)}` : null },
      { label: 'Saldo pendiente', value: c.saldoCliente.saldoPendiente, kind: 'money' },
      { label: 'Total pagado', value: c.saldoCliente.totalPagos, kind: 'money' },
      { label: 'Último pago', value: c.saldoCliente.ultimoPago, kind: 'date' },
      { label: 'Cliente desde', value: c.creadoEn, kind: 'date' },
    ];
  });
}
