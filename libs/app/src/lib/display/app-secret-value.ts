import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideCopy, lucideEye, lucideEyeOff } from '@ng-icons/lucide';
import { AppToast } from '../feedback/app-toast';
import { AppIconButton } from '../primitives/app-button';

const OCULTO = '••••••••';

/**
 * Dato que no debe verse a simple vista (contraseña de Wi-Fi, credenciales): oculto hasta pulsar el ojo,
 * con botón para copiarlo. Sin valor muestra «—» y no ofrece nada.
 */
@Component({
  selector: 'app-secret-value',
  imports: [AppIconButton],
  providers: [provideIcons({ lucideCopy, lucideEye, lucideEyeOff })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-flex min-w-0 items-center gap-1' },
  template: `
    @if (value()) {
      <span class="min-w-0 text-sm break-all" [class.tabular-nums]="!visible()">{{ visible() ? value() : oculto }}</span>
      <app-icon-button
        size="sm"
        [icon]="visible() ? 'lucideEyeOff' : 'lucideEye'"
        [label]="visible() ? 'Ocultar' : 'Mostrar'"
        (click)="visible.set(!visible())"
      />
      <app-icon-button size="sm" icon="lucideCopy" label="Copiar" (click)="copiar()" />
    } @else {
      <span class="text-sm">—</span>
    }
  `,
})
export class AppSecretValue {
  private readonly toast = inject(AppToast);

  readonly value = input<string | null | undefined>();

  protected readonly oculto = OCULTO;
  protected readonly visible = signal(false);

  protected async copiar(): Promise<void> {
    const valor = this.value();
    if (!valor) return;
    try {
      await navigator.clipboard.writeText(valor);
      this.toast.success('Copiado');
    } catch {
      this.toast.warning('No se pudo copiar');
    }
  }
}
