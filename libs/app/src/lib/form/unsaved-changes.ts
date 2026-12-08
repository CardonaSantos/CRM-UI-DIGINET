import { DestroyRef, inject } from '@angular/core';
import { type CanDeactivateFn, Router } from '@angular/router';
import { SESSION_ENDED_NAVIGATION } from '@nova/shared/util';
import { AppConfirm, type AppConfirmOptions } from '../overlay/app-confirm';

export const DISCARD_CHANGES: AppConfirmOptions = {
  title: '¿Salir sin guardar?',
  description: 'Perderás los cambios que no has guardado.',
  confirmLabel: 'Salir sin guardar',
  cancelLabel: 'Seguir editando',
  tone: 'danger',
};

export interface AppUnsavedChanges {
  /** true si se puede salir (no hay cambios, o el usuario aceptó perderlos). */
  confirmDiscard(): Promise<boolean>;
  /** Llamar tras guardar y antes de navegar. */
  markSaved(): void;
}

/**
 * Protege un formulario de página: pregunta al navegar y al cerrar o recargar
 * la pestaña. La ruta además necesita `canDeactivate: [unsavedChangesGuard]`.
 *
 * `readonly unsaved = injectUnsavedChanges(() => this.f().dirty());`
 */
export function injectUnsavedChanges(isDirty: () => boolean): AppUnsavedChanges {
  const confirm = inject(AppConfirm);
  let saved = false;
  let asking: Promise<boolean> | null = null;
  const pending = () => !saved && isDirty();

  const onBeforeUnload = (event: BeforeUnloadEvent) => {
    if (pending()) event.preventDefault();
  };
  window.addEventListener('beforeunload', onBeforeUnload);
  inject(DestroyRef).onDestroy(() => window.removeEventListener('beforeunload', onBeforeUnload));

  return {
    confirmDiscard: () => {
      if (!pending()) return Promise.resolve(true);
      asking ??= confirm.ask(DISCARD_CHANGES).finally(() => (asking = null));
      return asking;
    },
    markSaved: () => (saved = true),
  };
}

/** Lee la propiedad `unsaved` de la página. Si la sesión terminó, no retiene a nadie. */
export const unsavedChangesGuard: CanDeactivateFn<{ unsaved?: AppUnsavedChanges }> = (component) => {
  if (inject(Router).currentNavigation()?.extras.info === SESSION_ENDED_NAVIGATION) return true;
  return component.unsaved?.confirmDiscard() ?? true;
};
