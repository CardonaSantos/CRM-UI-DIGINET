import type { FieldTree, ValidationError } from '@angular/forms/signals';
import { toApiError } from '@nova/shared/util';

/** `costos.costoManoObra` → el campo del formulario, o null si no existe. */
function findField(root: FieldTree<unknown>, path: string): FieldTree<unknown> | null {
  let node: unknown = root;
  for (const segment of path.split('.')) {
    node = (node as Record<string, unknown> | undefined)?.[segment];
    if (!node) return null;
  }
  return node as FieldTree<unknown>;
}

/**
 * Lleva `campos` del servidor a sus inputs; `app-field` los muestra. Se
 * devuelve desde la acción de `submit()`:
 *
 * `try { await guardar.mutateAsync(dto) } catch (e) { return serverFieldErrors(this.f, e) }`
 *
 * `aliases` traduce nombres cuando el formulario no usa el del servidor. Los
 * campos sin input no se pierden: ya salen en el toast.
 */
export function serverFieldErrors<T>(
  form: FieldTree<T>,
  error: unknown,
  aliases: Record<string, string> = {},
): ValidationError.WithFieldTree[] | undefined {
  const errors = toApiError(error).campos.flatMap(({ campo, mensajes }) => {
    const fieldTree = findField(form as FieldTree<unknown>, aliases[campo] ?? campo);
    return fieldTree ? [{ kind: 'server', message: mensajes.join('. '), fieldTree }] : [];
  });
  return errors.length ? errors : undefined;
}
