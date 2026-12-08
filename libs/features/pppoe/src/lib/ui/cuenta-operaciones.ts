import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { lucideHistory } from '@ng-icons/lucide';
import { AppDataReady, AppDataState, AppSection, AppTimeline } from '@nova/app';
import { Authorization, CRM_PERMISSION } from '@nova/core/auth';
import { injectOperacionesDeCuenta } from '../data-access/cuentas.queries';
import { lineaOperaciones } from './cuenta-datos';

/** Lo que se le ha mandado hacer al router con esta cuenta. */
@Component({
  selector: 'nv-cuenta-operaciones',
  imports: [AppDataState, AppDataReady, AppSection, AppTimeline, RouterLink],
  providers: [provideIcons({ lucideHistory })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-data-state [query]="operaciones" loadingShape="block" [empty]="operaciones.data()?.data?.length === 0" emptyTitle="Sin operaciones en el router" emptyIcon="lucideHistory">
      <ng-template appDataReady>
        <app-section title="Operaciones">
          <app-timeline [items]="linea()" />
          @if (ocultas(); as n) {
            <p class="text-muted-foreground text-sm">Hay {{ n }} operaciones más antiguas.</p>
          }
          @if (puedeVer) {
            <a
              class="text-primary focus-visible:ring-ring self-start rounded-sm text-sm font-semibold underline-offset-4 outline-none hover:underline focus-visible:ring-2"
              routerLink="/pppoe/operaciones"
              [queryParams]="{ cuentaPppoeId: cuentaId() }"
              >Ver en operaciones</a
            >
          }
        </app-section>
      </ng-template>
    </app-data-state>
  `,
})
export class CuentaOperaciones {
  readonly cuentaId = input.required<number>();

  protected readonly puedeVer = inject(Authorization).can(CRM_PERMISSION.PPPOE_OPERACIONES_VER);

  protected readonly operaciones = injectOperacionesDeCuenta(() => this.cuentaId());
  protected readonly linea = computed(() => lineaOperaciones(this.operaciones.data()?.data ?? []));
  protected readonly ocultas = computed(() => {
    const pagina = this.operaciones.data();
    return pagina ? Math.max(0, pagina.meta.total - pagina.data.length) : 0;
  });
}
