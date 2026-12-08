import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppBadge, AppKeyValue, AppSection } from '@nova/app';
import { type CasoMoraDetalle, ESTADO_CASO } from '../data-access/cobranza.models';
import { datosCierre, datosDeuda, datosSeguimiento } from './caso-datos';

const ENLACE = 'text-primary focus-visible:ring-ring self-start rounded-sm font-semibold wrap-break-word underline-offset-4 outline-none hover:underline focus-visible:ring-2';

/** Quién debe, cuánto, en qué va el seguimiento y cómo se cerró. */
@Component({
  selector: 'nv-caso-ficha',
  imports: [AppSection, AppBadge, AppKeyValue, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'grid min-w-0 grid-cols-1 items-start gap-4 lg:grid-cols-2' },
  template: `
    @let c = caso();
    <app-section>
      <div class="flex flex-col gap-3">
        <div class="flex flex-wrap items-center gap-2">
          <a [class]="enlace" [routerLink]="['/clientes', c.cliente.id]" [queryParams]="{ tab: 'facturas' }">{{ c.cliente.nombre }}</a>
          <app-badge [tone]="estado().tone" [dot]="true">{{ estado().label }}</app-badge>
        </div>
        <app-key-value [items]="deuda()" />
        @if (c.facturaMasAntiguaId) {
          <a [class]="enlace + ' text-sm'" [routerLink]="['/facturas', c.facturaMasAntiguaId]">Ver la factura vencida más antigua</a>
        }
      </div>
    </app-section>
    <app-section title="Seguimiento">
      <app-key-value [items]="seguimiento()" />
    </app-section>
    @if (c.cerradoEn) {
      <app-section class="lg:col-span-2" title="Cierre">
        <app-key-value [items]="cierre()" />
      </app-section>
    }
  `,
})
export class CasoFicha {
  readonly caso = input.required<CasoMoraDetalle>();

  protected readonly enlace = ENLACE;
  protected readonly estado = computed(() => ESTADO_CASO[this.caso().estado]);
  protected readonly deuda = computed(() => datosDeuda(this.caso()));
  protected readonly seguimiento = computed(() => datosSeguimiento(this.caso()));
  protected readonly cierre = computed(() => datosCierre(this.caso()));
}
