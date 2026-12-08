import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { lucideRotateCcw } from '@ng-icons/lucide';
import { AppBadge, AppButton, AppSection } from '@nova/app';
import type { OperacionDetalle } from '../data-access/operaciones.models';
import { pareceAtascada } from './accion-datos';
import { clienteDeOperacion, estadoOperacion, tituloOperacion } from './operacion-datos';
import { injectGestosOperacion } from './operacion-gestos';

const ENLACE = 'text-primary focus-visible:ring-ring self-start rounded-sm font-semibold wrap-break-word underline-offset-4 outline-none hover:underline focus-visible:ring-2';

/** Qué se pidió, cómo va y lo que se puede hacer con ello. */
@Component({
  selector: 'nv-operacion-resumen',
  imports: [AppSection, AppBadge, AppButton, RouterLink],
  providers: [provideIcons({ lucideRotateCcw })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let o = operacion();
    <app-section>
      <div class="flex flex-col gap-3">
        <app-badge class="self-start" [tone]="estado().tone" [dot]="true">{{ estado().label }}</app-badge>
        <span class="font-semibold wrap-break-word">{{ titulo() }}</span>
        <div class="flex flex-col">
          <a [class]="enlace" [routerLink]="['/clientes', o.cuentaPppoe.accesoInternet.cliente.id]">{{ cliente() }}</a>
          <a [class]="enlace + ' text-sm'" [routerLink]="['/pppoe/cuentas', o.cuentaPppoeId]">Cuenta {{ o.usuarioPppoeSnapshot }}</a>
        </div>
        <div class="flex flex-col gap-2 empty:hidden">
          @if (gestos.puede && o.acciones.reintentar.habilitada) {
            <app-button size="lg" [block]="true" leftIcon="lucideRotateCcw" (click)="reintentar.emit()">Reintentar</app-button>
          }
          @if (gestos.puede && atascada()) {
            <app-button variant="outline" [loading]="gestos.recuperando()" (click)="gestos.recuperar(o.id)">Cerrar operación atascada</app-button>
          }
          @if (gestos.puede && o.acciones.cancelar.habilitada) {
            <app-button variant="danger" (click)="gestos.cancelar(o.id)">Cancelar operación</app-button>
          }
        </div>
      </div>
    </app-section>
  `,
})
export class OperacionResumen {
  readonly operacion = input.required<OperacionDetalle>();
  /** Cuándo llegó: con eso se mide si la orden lleva demasiado. */
  readonly consultadaEn = input.required<number>();
  readonly reintentar = output();

  protected readonly gestos = injectGestosOperacion();
  protected readonly enlace = ENLACE;
  protected readonly estado = computed(() => estadoOperacion(this.operacion().estado));
  protected readonly titulo = computed(() => tituloOperacion(this.operacion()));
  protected readonly cliente = computed(() => clienteDeOperacion(this.operacion()));
  protected readonly atascada = computed(() => {
    const o = this.operacion();
    return o.acciones.recuperar.habilitada && pareceAtascada(o.iniciadoEn, this.consultadaEn());
  });
}
