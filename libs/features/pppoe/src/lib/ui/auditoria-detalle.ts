import { ChangeDetectionStrategy, Component, computed, model } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppBadge, AppDrawer, AppKeyValue } from '@nova/app';
import { ACCION_AUDITORIA, type RegistroAuditoria } from '../data-access/auditoria.models';
import { clienteDe, datosRegistro } from './auditoria-datos';

const ENLACE = 'text-primary focus-visible:ring-ring self-start rounded-sm font-semibold wrap-break-word underline-offset-4 outline-none hover:underline focus-visible:ring-2';

/** Un hecho de la bitácora, completo. El servidor no tiene detalle aparte: llega en la lista. */
@Component({
  selector: 'nv-auditoria-detalle',
  imports: [AppDrawer, AppBadge, AppKeyValue, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-drawer title="Registro de la bitácora" side="right" size="form" [padded]="true" [open]="!!registro()" (openChange)="$event || registro.set(null)">
      @if (registro(); as r) {
        <div class="flex min-w-0 flex-col gap-4">
          <app-badge class="self-start" [tone]="accion()!.tone" [dot]="true">{{ accion()!.label }}</app-badge>
          <p class="text-sm wrap-break-word">{{ r.descripcion }}</p>
          @if (cliente(); as nombre) {
            <a [class]="enlace" [routerLink]="['/clientes', r.cliente!.id]">{{ nombre }}</a>
          }
          <app-key-value [items]="datos()" />
          @if (r.instalacionId) {
            <a [class]="enlace + ' text-sm'" [routerLink]="['/instalaciones', r.instalacionId]">Ver la instalación</a>
          }
          @if (r.desinstalacionId) {
            <a [class]="enlace + ' text-sm'" [routerLink]="['/desinstalaciones', r.desinstalacionId]">Ver la desinstalación</a>
          }
        </div>
      }
    </app-drawer>
  `,
})
export class AuditoriaDetalle {
  /** `null` cierra el panel. */
  readonly registro = model<RegistroAuditoria | null>(null);

  protected readonly enlace = ENLACE;
  protected readonly accion = computed(() => {
    const r = this.registro();
    return r ? ACCION_AUDITORIA[r.accion] : null;
  });
  protected readonly cliente = computed(() => {
    const r = this.registro();
    return r ? clienteDe(r) : null;
  });
  protected readonly datos = computed(() => {
    const r = this.registro();
    return r ? datosRegistro(r) : [];
  });
}
