import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppBadge, AppKeyValue, AppSection } from '@nova/app';
import { nombreCliente } from '@nova/core/operaciones';
import { type DesinstalacionDetalle, ESTADO_DESINSTALACION } from '../data-access/desinstalaciones.models';
import { datosAgenda } from './desinstalacion-datos';

const ENLACE = 'text-primary focus-visible:ring-ring self-start rounded-sm font-semibold wrap-break-word underline-offset-4 outline-none hover:underline focus-visible:ring-2';

/** De quién es, en qué va y cuándo: siempre a la vista junto a las pestañas. */
@Component({
  selector: 'nv-desinstalacion-resumen',
  imports: [AppSection, AppBadge, AppKeyValue, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let d = desinstalacion();
    <app-section>
      <div class="flex flex-col gap-3">
        <app-badge class="self-start" [tone]="estado().tone" [dot]="true">{{ estado().label }}</app-badge>
        <div class="flex flex-col">
          <a [class]="enlace" [routerLink]="['/clientes', d.cliente.id]">{{ cliente() }}</a>
          @if (d.cliente.telefono) {
            <a [class]="enlace + ' text-sm'" [href]="'tel:' + d.cliente.telefono">{{ d.cliente.telefono }}</a>
          }
          @if (d.cliente.direccion) {
            <span class="text-muted-foreground text-sm wrap-break-word">{{ d.cliente.direccion }}</span>
          }
        </div>
        <app-key-value [items]="agenda()" />
        @if (d.ticket) {
          <a [class]="enlace + ' text-sm'" [routerLink]="['/tickets', d.ticket.id]">Ticket #{{ d.ticket.id }}{{ d.ticket.titulo ? ': ' + d.ticket.titulo : '' }}</a>
        }
      </div>
    </app-section>
  `,
})
export class DesinstalacionResumen {
  readonly desinstalacion = input.required<DesinstalacionDetalle>();

  protected readonly enlace = ENLACE;
  protected readonly estado = computed(() => ESTADO_DESINSTALACION[this.desinstalacion().estado]);
  protected readonly cliente = computed(() => nombreCliente(this.desinstalacion().cliente));
  protected readonly agenda = computed(() => datosAgenda(this.desinstalacion()));
}
