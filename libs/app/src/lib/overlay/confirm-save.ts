import type { AppConfirm } from './app-confirm';

/**
 * Pregunta antes de enviar un alta (guía de patrones §1): «¿Crear el plan «Hogar 20»?».
 * `label` dice qué se crea y `confirmLabel` repite la acción en el botón.
 */
export function confirmCreate(
  confirm: AppConfirm,
  label: string,
  options: { confirmLabel?: string; description?: string } = {},
): Promise<boolean> {
  return confirm.ask({
    title: `¿Crear ${label}?`,
    description: options.description,
    confirmLabel: options.confirmLabel ?? 'Crear',
  });
}

/** Pregunta antes de enviar una edición: «¿Guardar los cambios del plan «Hogar 20»?». Solo se llama si algo cambió. */
export function confirmSave(confirm: AppConfirm, label: string, options: { description?: string } = {}): Promise<boolean> {
  return confirm.ask({
    title: `¿Guardar los cambios ${label}?`,
    description: options.description ?? 'Se actualizarán sus datos.',
    confirmLabel: 'Guardar cambios',
  });
}
