import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, input, signal } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideTimer } from '@ng-icons/lucide';
import { AppBadge, AppIconBadge } from '@nova/app';
import { type TicketDetalle, duracionTexto } from '@nova/core/tickets';

/**
 * Tiempo de trabajo técnico. El servidor manda los minutos al momento de responder; con el reloj
 * corriendo se le suma lo transcurrido desde esa respuesta (`leidoEn`).
 */
@Component({
  selector: 'nv-ticket-reloj',
  imports: [AppIconBadge, AppBadge],
  providers: [provideIcons({ lucideTimer })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'bg-muted/50 flex items-center gap-3 rounded-lg border px-3 py-2.5' },
  template: `
    <app-icon-badge icon="lucideTimer" [tone]="corriendo() ? 'info' : 'neutral'" />
    <div class="flex min-w-0 flex-1 flex-col">
      <span class="text-muted-foreground text-xs font-medium tracking-wide uppercase">Tiempo trabajado</span>
      <span class="text-lg leading-tight font-semibold tabular-nums">{{ texto() }}</span>
    </div>
    @if (corriendo()) {
      <app-badge tone="info" [dot]="true">Corriendo</app-badge>
    }
  `,
})
export class TicketReloj {
  readonly tiempo = input.required<TicketDetalle['tiempoTrabajado']>();
  readonly leidoEn = input.required<number>();

  private readonly ahora = signal(Date.now());
  protected readonly corriendo = computed(() => this.tiempo().corriendoDesde !== null);
  protected readonly texto = computed(() => {
    const { minutos } = this.tiempo();
    if (minutos === null) return 'Sin registro';
    const extra = this.corriendo() ? Math.max(0, Math.floor((this.ahora() - this.leidoEn()) / 60_000)) : 0;
    return duracionTexto(minutos + extra);
  });

  constructor() {
    const pulso = setInterval(() => this.ahora.set(Date.now()), 15_000);
    inject(DestroyRef).onDestroy(() => clearInterval(pulso));
  }
}
