import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppBadge, AppKeyValue, AppSection, AppStatGroup, type AppStatItem } from '@nova/app';
import { type CreditoDetalle, ESTADO_CREDITO } from '../data-access/creditos.models';
import { condicionesCredito } from './credito-datos';

/** Columna fija del detalle: cuánto falta, a quién y con qué condiciones. Las cifras vienen del servidor. */
@Component({
  selector: 'nv-credito-ficha',
  imports: [AppSection, AppBadge, AppKeyValue, AppStatGroup, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-w-0 flex-col gap-4' },
  template: `
    @let c = credito();
    <app-section>
      <div class="flex flex-col gap-3">
        <div class="flex flex-wrap items-center gap-2">
          <a
            class="text-primary focus-visible:ring-ring rounded-sm font-heading text-lg leading-snug font-semibold wrap-break-word underline-offset-4 outline-none hover:underline focus-visible:ring-2"
            [routerLink]="['/clientes', c.clienteId]"
          >
            {{ c.clienteNombre }}
          </a>
          <app-badge [tone]="estado().tone" [dot]="true">{{ estado().label }}</app-badge>
        </div>
        <app-stat-group [items]="cifras()" />
      </div>
    </app-section>
    <app-section title="Condiciones">
      <app-key-value [items]="condiciones()" />
    </app-section>
  `,
})
export class CreditoFicha {
  readonly credito = input.required<CreditoDetalle>();

  protected readonly estado = computed(() => ESTADO_CREDITO[this.credito().estado]);
  protected readonly condiciones = computed(() => condicionesCredito(this.credito()));
  protected readonly cifras = computed<AppStatItem[]>(() => {
    const r = this.credito().resumen;
    return [
      { label: 'Saldo pendiente', value: r.saldoPendiente, format: 'money' },
      { label: 'Pagado', value: r.pagado, format: 'money' },
      { label: 'Mora pendiente', value: r.moraPendiente, format: 'money', tone: r.moraPendiente > 0 ? 'danger' : undefined },
      { label: 'Cuotas vencidas', value: r.cuotasVencidas, tone: r.cuotasVencidas > 0 ? 'warning' : undefined },
    ];
  });
}
