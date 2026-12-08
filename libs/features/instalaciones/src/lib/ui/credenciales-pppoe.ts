import { ChangeDetectionStrategy, Component, effect, inject, input, signal, untracked } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideEye } from '@ng-icons/lucide';
import { AppButton, AppConfirm, AppSecretValue } from '@nova/app';
import { injectRevelarCredenciales } from '../data-access/instalaciones.queries';
import type { CredencialPppoe } from '../data-access/pppoe.models';

/** La contraseña PPPoE de una instalación: se pide a propósito y no queda guardada. */
@Component({
  selector: 'nv-credenciales-pppoe',
  imports: [AppButton, AppSecretValue],
  providers: [provideIcons({ lucideEye })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  template: `
    @for (k of credenciales(); track k.cuentaPppoeId) {
      <dl class="w-full">
        <div class="flex flex-wrap items-center gap-2">
          <dt class="text-muted-foreground text-sm">Contraseña</dt>
          <dd><app-secret-value [value]="k.contrasena" /></dd>
        </div>
      </dl>
    } @empty {
      <app-button variant="outline" leftIcon="lucideEye" [loading]="revelar.isPending()" (click)="ver()">Ver credenciales</app-button>
    }
  `,
})
export class CredencialesPppoe {
  readonly instalacionId = input.required<number>();

  private readonly confirm = inject(AppConfirm);
  protected readonly revelar = injectRevelarCredenciales();
  protected readonly credenciales = signal<readonly CredencialPppoe[]>([]);

  constructor() {
    effect(() => {
      this.instalacionId();
      untracked(() => this.credenciales.set([]));
    });
  }

  protected async ver(): Promise<void> {
    const ok = await this.confirm.ask({ title: '¿Ver las credenciales PPPoE?', description: 'La consulta queda registrada con tu usuario.', confirmLabel: 'Ver credenciales' });
    if (!ok) return;
    try {
      this.credenciales.set((await this.revelar.mutateAsync(this.instalacionId())).credenciales);
    } catch {
      return; // El toast con el motivo ya salió.
    }
  }
}
