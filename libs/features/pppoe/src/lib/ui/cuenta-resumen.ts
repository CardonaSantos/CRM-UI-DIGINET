import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { lucidePower, lucidePowerOff, lucideTrash2, lucideWrench } from '@ng-icons/lucide';
import { AppBadge, AppButton, AppSection } from '@nova/app';
import { Authorization, CRM_PERMISSION } from '@nova/core/auth';
import type { CuentaDetalle } from '../data-access/cuentas.models';
import type { AccionCuenta } from '../data-access/operaciones.models';
import { estadoCuenta, nombreDe, planDe } from './cuenta-datos';

const ENLACE = 'text-primary focus-visible:ring-ring self-start rounded-sm font-semibold wrap-break-word underline-offset-4 outline-none hover:underline focus-visible:ring-2';

/** En qué está la cuenta, de quién es y lo que se hace con ella, a mano también en el teléfono. */
@Component({
  selector: 'nv-cuenta-resumen',
  imports: [AppSection, AppBadge, AppButton, RouterLink],
  providers: [provideIcons({ lucidePower, lucidePowerOff, lucideTrash2, lucideWrench })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let c = cuenta();
    <app-section>
      <div class="flex flex-col gap-3">
        <app-badge class="self-start" [tone]="estado().tone" [dot]="true">{{ estado().label }}</app-badge>
        <div class="flex flex-col">
          <a [class]="enlace" [routerLink]="['/clientes', c.cliente.id]">{{ cliente() }}</a>
          @if (c.cliente.telefono) {
            <a [class]="enlace + ' text-sm'" [href]="'tel:' + c.cliente.telefono">{{ c.cliente.telefono }}</a>
          }
          @if (c.cliente.direccion) {
            <span class="text-muted-foreground text-sm wrap-break-word">{{ c.cliente.direccion }}</span>
          }
        </div>
        @if (plan(); as p) {
          <span class="text-sm wrap-break-word">{{ p }}</span>
        }
        <div class="flex flex-col gap-2 empty:hidden">
          @if (puedeSuspender && c.acciones.suspender.habilitada) {
            <app-button size="lg" [block]="true" variant="danger" leftIcon="lucidePowerOff" (click)="pedir.emit('suspender')">Suspender servicio</app-button>
          }
          @if (puedeReactivar && c.acciones.reactivar.habilitada) {
            <app-button size="lg" [block]="true" leftIcon="lucidePower" (click)="pedir.emit('reactivar')">Reactivar servicio</app-button>
          }
          @if (puedeDarDeBaja && activarAqui()) {
            <app-button size="lg" [block]="true" leftIcon="lucidePower" (click)="pedir.emit('activar')">Activar servicio</app-button>
          }
          @if (instalacion(); as id) {
            <app-button size="lg" [block]="true" leftIcon="lucideWrench" (click)="irA(id)">Activar desde la instalación</app-button>
          }
          @if (puedeDarDeBaja && c.acciones.darDeBaja.habilitada) {
            <app-button variant="ghost" leftIcon="lucideTrash2" (click)="pedir.emit('dar-de-baja')">Dar de baja</app-button>
          }
        </div>
      </div>
    </app-section>
  `,
})
export class CuentaResumen {
  readonly cuenta = input.required<CuentaDetalle>();
  readonly pedir = output<AccionCuenta | 'activar'>();

  private readonly router = inject(Router);
  private readonly authz = inject(Authorization);
  protected readonly puedeSuspender = this.authz.can(CRM_PERMISSION.PPPOE_SUSPENDER);
  protected readonly puedeReactivar = this.authz.can(CRM_PERMISSION.PPPOE_REACTIVAR);
  protected readonly puedeDarDeBaja = this.authz.can(CRM_PERMISSION.PPPOE_ADMINISTRACION_VER);
  protected readonly activarAqui = computed(() => {
    const { activar } = this.cuenta().acciones;
    return activar.habilitada && activar.flujo === 'ALTA_MANUAL';
  });
  /** La primera activación de una cuenta de instalación se hace allá. */
  protected readonly instalacion = computed(() => {
    const { activar } = this.cuenta().acciones;
    return activar.habilitada && activar.flujo === 'INSTALACION' ? activar.instalacionId : null;
  });

  protected readonly enlace = ENLACE;
  protected readonly estado = computed(() => estadoCuenta(this.cuenta().estadoCuenta));
  protected readonly cliente = computed(() => nombreDe(this.cuenta().cliente));
  protected readonly plan = computed(() => planDe(this.cuenta().servicioInternet));

  protected irA(instalacionId: number): void {
    void this.router.navigate(['/instalaciones', instalacionId]);
  }
}
