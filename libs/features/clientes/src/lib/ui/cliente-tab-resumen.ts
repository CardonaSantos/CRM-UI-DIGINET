import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { AppBadge, AppEmptyState, AppKeyValue, AppSection, AppStack } from '@nova/app';
import { type ClienteFicha, RELACION_CONTACTO } from '../data-access/clientes.models';
import { datosPersonales, datosServicio, datosZona } from './cliente-ficha-datos';
import { ClienteUbicacion } from './cliente-ubicacion';

/** Pestaña «Resumen»: todo lo que se sabe del cliente, por secciones y de solo lectura. */
@Component({
  selector: 'nv-cliente-tab-resumen',
  imports: [AppStack, AppSection, AppKeyValue, AppBadge, AppEmptyState, ClienteUbicacion],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-stack gap="md">
      <app-section title="Datos personales"><app-key-value [items]="personales()" /></app-section>
      <nv-cliente-ubicacion [cliente]="cliente()" />
      <app-section title="Servicio y facturación">
        <app-key-value [items]="servicio()" />
        <app-key-value [items]="zona()" />
        @if (cliente().clienteServicio.length) {
          <div class="flex flex-col gap-2">
            <span class="text-muted-foreground text-xs font-medium tracking-wide uppercase">Servicios adicionales</span>
            <div class="flex flex-wrap gap-2">
              @for (s of cliente().clienteServicio; track s.id) {
                <app-badge>{{ s.servicio.nombre }}</app-badge>
              }
            </div>
          </div>
        }
      </app-section>
      <app-section title="Contactos adicionales">
        @for (c of cliente().contactos; track c.id) {
          <div class="flex flex-col gap-0.5 rounded-lg border p-3">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-medium">{{ c.nombre }}</span>
              <app-badge>{{ relacion[c.relacion] }}</app-badge>
              @if (c.whatsapp) {
                <app-badge tone="success">WhatsApp</app-badge>
              }
            </div>
            <span class="text-muted-foreground text-sm tabular-nums">{{ c.telefono }}</span>
            @if (c.nota) {
              <span class="text-muted-foreground text-sm">{{ c.nota }}</span>
            }
          </div>
        } @empty {
          <app-empty-state title="Sin contactos adicionales" />
        }
      </app-section>
    </app-stack>
  `,
})
export class ClienteTabResumen {
  readonly cliente = input.required<ClienteFicha>();

  protected readonly relacion = RELACION_CONTACTO;
  protected readonly personales = computed(() => datosPersonales(this.cliente()));
  protected readonly servicio = computed(() => datosServicio(this.cliente()));
  protected readonly zona = computed(() => datosZona(this.cliente()));
}
