import { ChangeDetectionStrategy, Component, Injectable, computed, inject } from '@angular/core';
import { toast } from '@spartan-ng/brain/sonner';
import { ThemeService } from '@nova/core/theme';
import { HlmToaster } from '@nova/ui/sonner';

/**
 * Servicio de notificaciones. Las features no importan sonner directo.
 * `id`: un mismo aviso repetido (varias peticiones que fallan igual) se muestra una vez.
 */
@Injectable({ providedIn: 'root' })
export class AppToast {
  success(message: string, description?: string, id?: string): void {
    toast.success(message, options(description, id));
  }

  error(message: string, description?: string, id?: string): void {
    toast.error(message, options(description, id));
  }

  info(message: string, description?: string, id?: string): void {
    toast.info(message, options(description, id));
  }

  warning(message: string, description?: string, id?: string): void {
    toast.warning(message, options(description, id));
  }
}

const options = (description?: string, id?: string) => (id ? { description, id } : { description });

/** Contenedor de toasts. Se monta una sola vez en el componente raíz. */
@Component({
  selector: 'app-toaster',
  imports: [HlmToaster],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<hlm-toaster [theme]="theme()" position="top-center" [closeButton]="true" [richColors]="true" />`,
})
export class AppToaster {
  private readonly themeService = inject(ThemeService);
  protected readonly theme = computed(() => (this.themeService.isDark() ? 'dark' : 'light'));
}
