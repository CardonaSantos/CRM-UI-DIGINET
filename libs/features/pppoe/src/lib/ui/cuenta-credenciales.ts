import { ChangeDetectionStrategy, Component, effect, inject, input, signal, untracked } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideEye } from '@ng-icons/lucide';
import { AppButton, AppConfirm, AppSecretValue, AppSection } from '@nova/app';
import { Authorization, CRM_PERMISSION } from '@nova/core/auth';
import { injectRevelarCuenta } from '../data-access/cuentas.queries';

/** Usuario y contraseña para configurar el equipo. La contraseña se pide a propósito y no queda guardada. */
@Component({
  selector: 'nv-cuenta-credenciales',
  imports: [AppSection, AppSecretValue, AppButton],
  providers: [provideIcons({ lucideEye })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-section title="Credenciales">
      <div class="flex min-w-0 flex-col gap-0.5">
        <span class="text-muted-foreground text-xs font-medium tracking-wide uppercase">Usuario</span>
        <span class="text-sm font-semibold break-all">{{ usuario() }}</span>
      </div>
      @if (contrasena(); as clave) {
        <div class="flex min-w-0 flex-col gap-0.5">
          <span class="text-muted-foreground text-xs font-medium tracking-wide uppercase">Contraseña</span>
          <app-secret-value [value]="clave" />
        </div>
      } @else if (puedeRevelar) {
        <div class="flex flex-col md:items-start">
          <app-button variant="outline" leftIcon="lucideEye" [loading]="revelar.isPending()" (click)="ver()">Ver contraseña</app-button>
        </div>
      }
    </app-section>
  `,
})
export class CuentaCredenciales {
  readonly cuentaId = input.required<number>();
  readonly usuario = input.required<string>();

  private readonly confirm = inject(AppConfirm);
  protected readonly puedeRevelar = inject(Authorization).can(CRM_PERMISSION.PPPOE_CREDENCIALES_REVELAR);
  protected readonly revelar = injectRevelarCuenta();
  protected readonly contrasena = signal<string | null>(null);

  constructor() {
    effect(() => {
      this.cuentaId();
      untracked(() => this.contrasena.set(null));
    });
  }

  protected async ver(): Promise<void> {
    const ok = await this.confirm.ask({ title: `¿Ver la contraseña de ${this.usuario()}?`, description: 'La consulta queda registrada con tu usuario.', confirmLabel: 'Ver contraseña' });
    if (!ok) return;
    const id = this.cuentaId();
    try {
      const { contrasena } = await this.revelar.mutateAsync(id);
      if (this.cuentaId() === id) this.contrasena.set(contrasena);
    } catch {
      return; // El toast con el motivo ya salió.
    }
  }
}
