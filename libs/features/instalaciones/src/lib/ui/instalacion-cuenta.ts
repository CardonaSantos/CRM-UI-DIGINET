import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucidePower } from '@ng-icons/lucide';
import { AppAlert, AppBadge, AppButton, AppConfirm, AppDataReady, AppDataState, AppKeyValue, AppSection, AppStack, AppToast } from '@nova/app';
import { Authorization, CRM_PERMISSION } from '@nova/core/auth';
import { ESTADO_PPPOE } from '@nova/core/catalogs';
import type { InstalacionDetalle } from '../data-access/instalaciones.models';
import { injectActivarPppoe, injectCuentaPppoe } from '../data-access/instalaciones.queries';
import type { CuentaPppoe } from '../data-access/pppoe.models';
import { CredencialesPppoe } from './credenciales-pppoe';
import { nombreCliente } from '@nova/core/operaciones';

/** La cuenta PPPoE de la instalación: en qué va, sus credenciales y la primera activación. */
@Component({
  selector: 'nv-instalacion-cuenta',
  imports: [AppSection, AppStack, AppDataState, AppDataReady, AppKeyValue, AppBadge, AppAlert, AppButton, CredencialesPppoe],
  providers: [provideIcons({ lucidePower })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let i = instalacion();
    <app-section title="Cuenta PPPoE">
      <app-data-state [query]="cuenta" loadingShape="block" [loadingLines]="3">
        <ng-template appDataReady let-c>
          <app-stack gap="md">
            <app-badge class="self-start" [tone]="estado(c).tone" [dot]="true">{{ estado(c).label ?? c.estadoCuenta }}</app-badge>
            <app-key-value [items]="datos(c)" />
            @if (c.ultimoError) {
              <app-alert tone="danger" title="Último error">{{ c.ultimoError }}</app-alert>
            }
            <div class="flex flex-wrap gap-2 empty:hidden">
              @if (activar(c); as a) {
                <app-button leftIcon="lucidePower" [disabled]="!a.habilitada" (click)="activarServicio()">Activar servicio</app-button>
              }
              @if (puedeRevelar && i.acciones.revelarCredenciales.habilitada) {
                <nv-credenciales-pppoe [instalacionId]="i.id" />
              }
            </div>
            @if (activar(c); as a) {
              @if (!a.habilitada && a.motivo) {
                <p class="text-muted-foreground text-sm">{{ a.motivo }}</p>
              }
            }
          </app-stack>
        </ng-template>
      </app-data-state>
    </app-section>
  `,
})
export class InstalacionCuenta {
  readonly instalacion = input.required<InstalacionDetalle>();

  private readonly confirm = inject(AppConfirm);
  private readonly toast = inject(AppToast);
  private readonly authz = inject(Authorization);
  private readonly puedeActivar = this.authz.can(CRM_PERMISSION.PPPOE_ACTIVAR_INICIAL);
  protected readonly puedeRevelar = this.authz.can(CRM_PERMISSION.PPPOE_CREDENCIALES_REVELAR);
  private readonly activacion = injectActivarPppoe();
  protected readonly cuenta = injectCuentaPppoe(() => this.instalacion().cuentaPppoe?.id ?? null);

  protected estado(c: CuentaPppoe) {
    return ESTADO_PPPOE[c.estadoCuenta] ?? { label: c.estadoCuenta, tone: 'neutral' as const };
  }

  protected datos(c: CuentaPppoe) {
    return [
      { label: 'Usuario', value: c.usuario },
      { label: 'Router', value: c.router.nombre },
      { label: 'Perfil', value: c.perfilHomologacion.codigoPerfil },
    ];
  }

  /** Solo la primera activación que el servidor asigna a esta instalación. */
  protected activar(c: CuentaPppoe) {
    const { id, fechaActivacionServicio } = this.instalacion();
    const a = c.acciones.activar;
    return this.puedeActivar && !fechaActivacionServicio && a.flujo === 'INSTALACION' && a.instalacionId === id ? a : null;
  }

  protected async activarServicio(): Promise<void> {
    const { id, cliente } = this.instalacion();
    const ok = await this.confirm.askPassword({
      title: `¿Activar el servicio de ${nombreCliente(cliente)}?`,
      description: 'Se crea y habilita su cuenta en el router. Si la instalación estaba programada, pasa a en proceso.',
      confirmLabel: 'Activar servicio',
      action: (contrasenaActual) => this.activacion.mutateAsync({ id, contrasenaActual }),
    });
    if (ok !== null) this.toast.success('Servicio activado');
  }
}
