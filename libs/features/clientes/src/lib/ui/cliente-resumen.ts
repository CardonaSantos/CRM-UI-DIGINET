import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideCircleAlert, lucideClock, lucideTriangleAlert, lucideUserCheck } from '@ng-icons/lucide';
import { AppGrid, AppStatCard } from '@nova/app';
import type { ResumenCartera } from '../data-access/clientes.models';

/**
 * Las cifras de la cartera completa, tal como las calcula el servidor. Cada una abre la lista
 * filtrada. «Activos» cuenta el estado del servicio; las otras tres, la cobranza (un cliente
 * puede estar activo y moroso a la vez).
 */
@Component({
  selector: 'nv-cliente-resumen',
  imports: [AppGrid, AppStatCard],
  providers: [
    provideIcons({
      lucideCircleAlert,
      lucideClock,
      lucideTriangleAlert,
      lucideUserCheck,
    }),
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-grid [cols]="{ base: 2, md: 4 }" gap="sm">
      <app-stat-card
        [compact]="true"
        title="Activos"
        icon="lucideUserCheck"
        tone="success"
        link="/clientes"
        [queryParams]="{ estado: 'ACTIVO' }"
        [loading]="cargando()"
        [value]="resumen()?.activos ?? null"
      />
      <app-stat-card
        [compact]="true"
        title="Pago pendiente"
        icon="lucideClock"
        tone="warning"
        link="/clientes"
        [queryParams]="{ estadoCobranza: 'PAGO_PENDIENTE' }"
        [loading]="cargando()"
        [value]="resumen()?.pagoPendiente ?? null"
      />
      <app-stat-card
        [compact]="true"
        title="Atrasados"
        icon="lucideTriangleAlert"
        tone="warning"
        link="/clientes"
        [queryParams]="{ estadoCobranza: 'ATRASADO' }"
        [loading]="cargando()"
        [value]="resumen()?.atrasados ?? null"
      />
      <app-stat-card
        [compact]="true"
        title="Morosos"
        icon="lucideCircleAlert"
        tone="danger"
        link="/clientes"
        [queryParams]="{ estadoCobranza: 'MOROSO' }"
        [loading]="cargando()"
        [value]="resumen()?.morosos ?? null"
      />
    </app-grid>
  `,
})
export class ClienteResumen {
  readonly resumen = input<ResumenCartera | undefined>();
  readonly cargando = input(false);
}
