import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Fila pulsable de una lista corta (panel de notificaciones): ocupa todo el ancho, deja crecer su contenido en varias
 * líneas y se ilumina al pasar el mouse. Con `highlight` se marca como pendiente (sin leer). El clic se escucha en el
 * propio `<app-list-button (click)="…">`.
 */
@Component({
  selector: 'app-list-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block w-full min-w-0' },
  template: `
    <button
      type="button"
      class="hover:bg-muted focus-visible:ring-ring flex w-full min-w-0 items-start gap-3 rounded-lg px-2 py-2 text-left outline-none focus-visible:ring-2"
      [class.bg-primary-soft]="highlight()"
    >
      <ng-content />
    </button>
  `,
})
export class AppListButton {
  readonly highlight = input(false);
}
