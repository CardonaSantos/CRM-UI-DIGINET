import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppBadge, AppKeyValue, AppSection } from '@nova/app';
import { ESTADO_INSTALACION, type InstalacionDetalle } from '../data-access/instalaciones.models';
import { nombreCliente } from '@nova/core/operaciones';
import { datosAgenda } from './instalacion-datos';

const ENLACE = 'text-primary focus-visible:ring-ring self-start rounded-sm font-semibold wrap-break-word underline-offset-4 outline-none hover:underline focus-visible:ring-2';

/** De quién es, en qué va y cuándo: siempre a la vista junto a las pestañas. */
@Component({
  selector: 'nv-instalacion-resumen',
  imports: [AppSection, AppBadge, AppKeyValue, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let i = instalacion();
    <app-section>
      <div class="flex flex-col gap-3">
        <app-badge class="self-start" [tone]="estado().tone" [dot]="true">{{ estado().label }}</app-badge>
        <div class="flex flex-col">
          <a [class]="enlace" [routerLink]="['/clientes', i.cliente.id]">{{ cliente() }}</a>
          @if (i.cliente.telefono) {
            <a [class]="enlace + ' text-sm'" [href]="'tel:' + i.cliente.telefono">{{ i.cliente.telefono }}</a>
          }
        </div>
        <app-key-value [items]="agenda()" />
        @if (i.ticket) {
          <a [class]="enlace + ' text-sm'" [routerLink]="['/tickets', i.ticket.id]">Ticket #{{ i.ticket.id }}{{ i.ticket.titulo ? ': ' + i.ticket.titulo : '' }}</a>
        }
      </div>
    </app-section>
  `,
})
export class InstalacionResumen {
  readonly instalacion = input.required<InstalacionDetalle>();

  protected readonly enlace = ENLACE;
  protected readonly estado = computed(() => ESTADO_INSTALACION[this.instalacion().estado]);
  protected readonly cliente = computed(() => nombreCliente(this.instalacion().cliente));
  protected readonly agenda = computed(() => datosAgenda(this.instalacion()));
}
