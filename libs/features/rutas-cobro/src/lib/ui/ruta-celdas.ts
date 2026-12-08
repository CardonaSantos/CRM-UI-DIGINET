import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { AppAvatar, AppProgress, formatDate } from '@nova/app';
import type { CobradorRuta, Ruta } from '../data-access/rutas-cobro.models';

@Component({
  selector: 'nv-ruta-celda-nombre',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-w-0 flex-col' },
  template: `
    @let r = ruta();
    <span class="font-medium break-words">{{ r.nombre }}</span>
    <span class="text-muted-foreground text-xs">Creada {{ fecha(r.creadoEn) }}</span>
  `,
})
export class RutaCeldaNombre {
  readonly ruta = input.required<Ruta>();
  protected readonly fecha = formatDate;
}

/** El cobrador con su foto, en la lista y en el detalle. */
@Component({
  selector: 'nv-ruta-cobrador',
  imports: [AppAvatar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-w-0 items-center gap-2' },
  template: `
    @if (cobrador(); as c) {
      <app-avatar size="sm" [name]="c.nombre" [src]="c.avatarUrl" />
      <span class="min-w-0 break-words">{{ c.nombre }}</span>
    } @else {
      <span class="text-muted-foreground">Sin cobrador</span>
    }
  `,
})
export class RutaCobrador {
  readonly cobrador = input.required<CobradorRuta | null>();
}

/** A cuántos clientes ya se les cobró algo en la ruta. */
@Component({
  selector: 'nv-ruta-celda-avance',
  imports: [AppProgress],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex w-32 flex-col gap-1' },
  template: `
    @let t = ruta().totales;
    <span class="tabular-nums">{{ t.clientesCobrados }} de {{ t.clientes }}</span>
    <app-progress [value]="porcentaje()" />
  `,
})
export class RutaCeldaAvance {
  readonly ruta = input.required<Ruta>();
  protected readonly porcentaje = computed(() => {
    const { clientes, clientesCobrados } = this.ruta().totales;
    return clientes ? Math.round((clientesCobrados / clientes) * 100) : 0;
  });
}
