import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideHistory } from '@ng-icons/lucide';
import { AppBadge, AppEmptyState, AppSection } from '@nova/app';
import type { DesinstalacionDetalle } from '../data-access/desinstalaciones.models';
import { historialPppoe } from './desinstalacion-datos';

/** Lo que se hizo con la cuenta PPPoE al retirarla; los errores se leen completos. */
@Component({
  selector: 'nv-desinstalacion-red',
  imports: [AppSection, AppBadge, AppEmptyState],
  providers: [provideIcons({ lucideHistory })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (movimientos().length) {
      <app-section title="Movimientos en la red">
        <ul class="divide-border flex flex-col divide-y">
          @for (m of movimientos(); track m.id) {
            <li class="flex flex-col gap-1 py-3 first:pt-0 last:pb-0">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="text-sm font-medium wrap-break-word">{{ m.titulo }}</span>
                @if (m.estado; as e) {
                  <app-badge [tone]="e.tone">{{ e.label }}</app-badge>
                }
              </div>
              @if (m.error) {
                <p class="text-danger text-sm wrap-break-word">{{ m.error }}</p>
              }
              <span class="text-muted-foreground text-xs">{{ m.quien }}</span>
            </li>
          }
        </ul>
      </app-section>
    } @else {
      <app-empty-state title="Sin movimientos en la red" icon="lucideHistory" [bordered]="true" />
    }
  `,
})
export class DesinstalacionRed {
  readonly desinstalacion = input.required<DesinstalacionDetalle>();

  protected readonly movimientos = computed(() => historialPppoe(this.desinstalacion()));
}
