import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { AppAvatar, AppBadge, AppProgress, formatDate } from '@nova/app';
import type { TecnicoMetrica } from '@nova/core/tickets';
import type { MetaTicket } from '../data-access/soporte-metas.models';

/** El técnico con su foto, en metas y en métricas. */
@Component({
  selector: 'nv-meta-tecnico',
  imports: [AppAvatar, AppBadge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-w-0 items-center gap-2' },
  template: `
    @let t = tecnico();
    <app-avatar size="sm" [name]="t.nombre" [src]="t.avatarUrl" />
    <span class="flex min-w-0 flex-col">
      <span class="flex flex-wrap items-center gap-1.5">
        <span class="font-medium">{{ t.nombre }}</span>
        @if (!t.activo) {
          <app-badge tone="neutral">Inactivo</app-badge>
        }
      </span>
      @if (detalle()) {
        <span class="text-muted-foreground text-xs">{{ detalle() }}</span>
      }
    </span>
  `,
})
export class CeldaTecnico {
  readonly tecnico = input.required<TecnicoMetrica>();
  readonly detalle = input<string | null>(null);
}

@Component({
  selector: 'nv-meta-celda-tecnico',
  imports: [CeldaTecnico],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
  template: `<nv-meta-tecnico [tecnico]="meta().tecnico" [detalle]="meta().titulo" />`,
})
export class MetaCeldaTecnico {
  readonly meta = input.required<MetaTicket>();
}

@Component({
  selector: 'nv-meta-celda-periodo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-w-0 flex-col pr-3 tabular-nums' },
  template: `
    @let m = meta();
    <span class="flex flex-wrap gap-x-1">
      <span class="whitespace-nowrap">{{ fecha(m.fechaInicio) }} –</span>
      <span class="whitespace-nowrap">{{ fecha(m.fechaFin) }}</span>
    </span>
    <span class="text-muted-foreground text-xs">
      {{ m.diasTranscurridos ? 'Día ' + m.diasTranscurridos + ' de ' + m.diasTotales : m.diasTotales + ' días' }}
    </span>
  `,
})
export class MetaCeldaPeriodo {
  readonly meta = input.required<MetaTicket>();
  protected readonly fecha = formatDate;
}

/** La barra se llena hasta 100; la cifra dice el porcentaje real, que puede pasarlo. */
@Component({
  selector: 'nv-meta-celda-avance',
  imports: [AppProgress],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex w-36 flex-col gap-1' },
  template: `
    @let m = meta();
    <span class="flex justify-between gap-2 tabular-nums">
      <span>{{ m.avance }} de {{ m.objetivo }}</span>
      <span class="text-muted-foreground">{{ m.porcentaje }}%</span>
    </span>
    <app-progress [value]="m.porcentaje" />
  `,
})
export class MetaCeldaAvance {
  readonly meta = input.required<MetaTicket>();
}
