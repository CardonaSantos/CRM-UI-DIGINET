import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppAlert, AppButton } from '@nova/app';
import { TIPO_OPERACION } from '@nova/core/operaciones';
import type { CuentaDetalle } from '../data-access/cuentas.models';
import { enCurso } from '../data-access/operaciones.queries';
import { pareceAtascada } from './accion-datos';
import { injectGestosOperacion } from './operacion-gestos';

const ENLACE = 'text-primary focus-visible:ring-ring self-center rounded-sm text-sm font-semibold underline-offset-4 outline-none hover:underline focus-visible:ring-2';

/** Lo que pasó con la última orden al router: se queda escrito hasta que se resuelva. */
@Component({
  selector: 'nv-cuenta-situacion',
  imports: [AppAlert, AppButton, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  template: `
    @let c = cuenta();
    @if (fallida(); as op) {
      <app-alert tone="danger" [title]="tipo(op.tipo) + (op.estado === 'PARCIAL' ? ': quedó incompleta' : ': falló')">
        {{ op.errorMensaje ?? c.ultimoError ?? 'El router no confirmó la orden.' }} Hasta reintentarla no se puede hacer otra cosa con la cuenta.
        <ng-container appAlertActions>
          @if (gestos.puede && c.acciones.reintentarOperacion.habilitada) {
            <app-button class="max-sm:w-full" (click)="reintentar.emit()">Reintentar</app-button>
          }
          <a [class]="enlace" [routerLink]="['/pppoe/operaciones', op.id]">Ver qué pasó</a>
        </ng-container>
      </app-alert>
    } @else if (pendiente(); as op) {
      <app-alert tone="info" [title]="tipo(op.tipo) + ': en curso'">
        Esta pantalla se actualiza sola. No hace falta repetir la orden.
        <ng-container appAlertActions>
          @if (gestos.puede && atascada()) {
            <app-button variant="outline" [loading]="gestos.recuperando()" (click)="gestos.recuperar(op.id)">Cerrar operación atascada</app-button>
          }
          <a [class]="enlace" [routerLink]="['/pppoe/operaciones', op.id]">Ver detalle</a>
        </ng-container>
      </app-alert>
    } @else if (c.ultimoError) {
      <app-alert tone="warning">Último problema con el router: {{ c.ultimoError }}</app-alert>
    }
  `,
})
export class CuentaSituacion {
  readonly cuenta = input.required<CuentaDetalle>();
  /** Cuándo llegó la cuenta: con eso se mide si la orden lleva demasiado. */
  readonly consultadaEn = input.required<number>();
  readonly reintentar = output();

  protected readonly gestos = injectGestosOperacion();
  protected readonly enlace = ENLACE;
  protected readonly tipo = (t: keyof typeof TIPO_OPERACION) => TIPO_OPERACION[t];

  protected readonly fallida = computed(() => {
    const op = this.cuenta().ultimaOperacion;
    return op && (op.estado === 'FALLIDA' || op.estado === 'PARCIAL') ? op : null;
  });
  protected readonly pendiente = computed(() => {
    const op = this.cuenta().ultimaOperacion;
    return op && enCurso(op.estado) ? op : null;
  });
  protected readonly atascada = computed(() => {
    const c = this.cuenta();
    return c.acciones.recuperarOperacion.habilitada && pareceAtascada(c.ultimaOperacion?.iniciadoEn ?? null, this.consultadaEn());
  });
}
