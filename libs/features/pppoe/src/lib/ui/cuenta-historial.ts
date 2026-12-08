import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { lucideHistory } from '@ng-icons/lucide';
import { AppDataReady, AppDataState, AppSection, AppTimeline, type AppTimelineItem } from '@nova/app';
import { ACCION_AUDITORIA } from '../data-access/auditoria.models';
import { injectAuditoriaList } from '../data-access/auditoria.queries';
import { quienDe } from './auditoria-datos';

const ENLACE = 'text-primary focus-visible:ring-ring self-start rounded-sm text-sm font-semibold underline-offset-4 outline-none hover:underline focus-visible:ring-2';

/** La bitácora de una sola cuenta. */
@Component({
  selector: 'nv-cuenta-historial',
  imports: [AppDataState, AppDataReady, AppSection, AppTimeline, RouterLink],
  providers: [provideIcons({ lucideHistory })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-data-state [query]="registros" loadingShape="block" [empty]="registros.data()?.data?.length === 0" emptyTitle="Sin movimientos registrados" emptyIcon="lucideHistory">
      <ng-template appDataReady>
        <app-section title="Historial">
          <app-timeline [items]="linea()" />
          <a [class]="enlace" routerLink="/pppoe/auditoria" [queryParams]="{ cuentaPppoeId: cuentaId() }">Ver en la auditoría</a>
        </app-section>
      </ng-template>
    </app-data-state>
  `,
})
export class CuentaHistorial {
  readonly cuentaId = input.required<number>();

  protected readonly enlace = ENLACE;
  protected readonly registros = injectAuditoriaList(() => ({ page: 1, limit: 30, cuentaPppoeId: this.cuentaId() }));
  protected readonly linea = computed<AppTimelineItem[]>(() =>
    (this.registros.data()?.data ?? []).map((r) => ({
      title: ACCION_AUDITORIA[r.accion].label ?? r.accion,
      tone: ACCION_AUDITORIA[r.accion].tone,
      date: r.creadoEn,
      description: [r.descripcion, quienDe(r)].filter(Boolean).join(' · '),
    })),
  );
}
