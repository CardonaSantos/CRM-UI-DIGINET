import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { AppAlert, AppBadge, AppButton, AppKeyValue, AppSection, AppStack } from '@nova/app';
import { Authorization, CRM_PERMISSION } from '@nova/core/auth';
import { ESTADO_PPPOE } from '@nova/core/catalogs';
import type { CuentaTecnica, InstalacionTecnica } from '../data-access/tecnico.models';
import { CredencialesPppoe } from './credenciales-pppoe';
import { InstalacionPrealta } from './instalacion-prealta';
import { datosAcceso } from './tecnico-datos';

/** Lo que el técnico necesita para dejar la conexión: plan, cuenta, credenciales y equipo. */
@Component({
  selector: 'nv-tecnico-conexion',
  imports: [AppSection, AppStack, AppKeyValue, AppBadge, AppAlert, AppButton, CredencialesPppoe, InstalacionPrealta],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let i = instalacion();
    <app-section title="Conexión">
      <app-stack gap="md">
        <app-key-value [items]="plan()" />
        @if (puedePrealta && i.acciones.reintentarPrealta.habilitada) {
          <app-alert tone="warning">
            El acceso PPPoE todavía no tiene una cuenta preparada.
            <app-button appAlertActions size="sm" variant="outline" (click)="preparando.set(true)">Preparar cuenta</app-button>
          </app-alert>
        }
        @for (a of i.accesos; track a.id) {
          @if (a.cuentaPppoe; as c) {
            <app-badge class="self-start" [tone]="estado(c).tone" [dot]="true">{{ estado(c).label ?? c.estado }}</app-badge>
          }
          <app-key-value [items]="datos(a)" />
          @if (a.cuentaPppoe?.ultimoError; as error) {
            <app-alert tone="danger" title="Último error">{{ error }}</app-alert>
          }
        }
        @if (puedeRevelar && i.acciones.revelarCredenciales.habilitada) {
          <div class="flex flex-wrap gap-2">
            <nv-credenciales-pppoe [instalacionId]="i.id" />
          </div>
        }
        @if (sinActivar()) {
          <p class="text-muted-foreground text-sm">El servicio todavía no está activado; lo activa la oficina.</p>
        }
        @for (e of i.equipos; track e.id) {
          <p class="text-sm wrap-break-word">{{ e.cantidad }} × {{ e.productoNombre ?? e.descripcion ?? 'Equipo' }}{{ e.serial ? ' · serie ' + e.serial : '' }}</p>
        }
      </app-stack>
    </app-section>
    @if (puedePrealta) {
      <nv-instalacion-prealta [instalacionId]="i.id" [planId]="i.servicioInternet?.id" [accesoId]="sinCuenta()?.id" [(open)]="preparando" />
    }
  `,
})
export class TecnicoConexion {
  readonly instalacion = input.required<InstalacionTecnica>();

  private readonly authz = inject(Authorization);
  protected readonly puedePrealta = this.authz.can(CRM_PERMISSION.PPPOE_PREALTA_REINTENTAR);
  protected readonly puedeRevelar = this.authz.can(CRM_PERMISSION.PPPOE_CREDENCIALES_REVELAR);
  protected readonly preparando = signal(false);
  protected readonly datos = datosAcceso;

  protected readonly plan = computed(() => {
    const p = this.instalacion().servicioInternet;
    return [{ label: 'Plan', value: p ? [p.nombre, p.velocidad].filter(Boolean).join(' · ') : null, wide: true }];
  });
  protected readonly sinCuenta = computed(() => this.instalacion().accesos.find((a) => a.metodoAutenticacion === 'PPPOE' && !a.cuentaPppoe));
  protected readonly sinActivar = computed(() => {
    const { agenda, accesos, estado } = this.instalacion();
    return estado === 'EN_PROCESO' && !agenda.servicioActivadoEn && accesos.some((a) => a.cuentaPppoe);
  });

  protected estado(c: CuentaTecnica) {
    return ESTADO_PPPOE[c.estado] ?? { label: c.estado, tone: 'neutral' as const };
  }
}
