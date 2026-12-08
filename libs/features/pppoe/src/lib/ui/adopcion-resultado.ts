import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { AppAlert, AppBadge, AppSection } from '@nova/app';
import type { Verificacion } from '../data-access/alta.models';
import { ESTADO_REMOTO, comprobaciones } from './alta-datos';

/** Lo que se encontró en el router, punto por punto. */
@Component({
  selector: 'nv-adopcion-resultado',
  imports: [AppSection, AppBadge, AppAlert],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let v = verificacion();
    <app-section title="En el router">
      <ul class="flex flex-col gap-3">
        @for (c of puntos(); track c.texto) {
          <li class="flex items-start justify-between gap-3">
            <div class="flex min-w-0 flex-col">
              <span class="text-sm">{{ c.texto }}</span>
              @if (c.detalle) {
                <span class="text-muted-foreground text-sm wrap-break-word">{{ c.detalle }}</span>
              }
            </div>
            <app-badge [tone]="c.bien ? 'success' : 'danger'">{{ c.bien ? 'Sí' : 'No' }}</app-badge>
          </li>
        }
      </ul>
      @if (remoto(); as r) {
        <app-badge class="self-start" [tone]="r.tone" [dot]="true">{{ r.label }}</app-badge>
      }
      @for (aviso of v.advertencias; track aviso) {
        <app-alert tone="warning">{{ aviso }}</app-alert>
      }
      @if (!v.puedeAdoptar) {
        <app-alert tone="danger">Así no se puede adoptar. Corrige los datos y vuelve a comprobar.</app-alert>
      }
    </app-section>
  `,
})
export class AdopcionResultado {
  readonly verificacion = input.required<Verificacion>();

  protected readonly puntos = computed(() => comprobaciones(this.verificacion()));
  protected readonly remoto = computed(() => {
    const estado = this.verificacion().estadoRemoto;
    return estado ? ESTADO_REMOTO[estado] : null;
  });
}
