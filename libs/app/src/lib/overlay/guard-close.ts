import { DISCARD_CHANGES } from '../form/unsaved-changes';
import type { AppConfirm } from './app-confirm';

/** Lo que comparten `app-dialog` y `app-drawer` para no cerrar un formulario con cambios. */
export interface AppClosable {
  open: { (): boolean; set(value: boolean): void };
  unsaved: () => boolean;
}

/** Cierre pedido por la página (botón "Cancelar"): pregunta si hay cambios. */
export async function requestClose(host: AppClosable, confirm: AppConfirm): Promise<void> {
  if (!host.unsaved() || (await confirm.ask(DISCARD_CHANGES))) host.open.set(false);
}

/**
 * Cierre del usuario (X, Escape o fondo): `open` aún es true. Con cambios se
 * reabre antes de destruir el contenido, así no se pierde lo escrito.
 * Si la página puso `open` en false, se respeta sin preguntar.
 */
export function onOverlayState(
  state: 'open' | 'closed',
  host: AppClosable,
  overlay: { open(): void },
  confirm: AppConfirm,
): void {
  if (state === 'closed' && host.open() && host.unsaved()) {
    overlay.open();
    void requestClose(host, confirm);
    return;
  }
  host.open.set(state === 'open');
}
