import { DestroyRef, inject } from '@angular/core';
import { type QueryKey, QueryClient } from '@tanstack/angular-query';
import { RealtimeService } from './realtime.service';
import type { ServerEventName } from './server-events';

/**
 * Un evento solo invalida: la pantalla vuelve a pedir por HTTP.
 * Se llama en el contexto de inyección de la página; deja de escuchar al salir.
 *
 * `injectInvalidateOn(['facturacion:cambiada'], [dashboardKeys.resumen()]);`
 */
export function injectInvalidateOn(events: readonly ServerEventName[], keys: readonly QueryKey[]): void {
  const realtime = inject(RealtimeService);
  const client = inject(QueryClient);
  const invalidate = () => keys.forEach((queryKey) => void client.invalidateQueries({ queryKey }));
  const stop = [...events.map((event) => realtime.on(event, invalidate)), realtime.onReconnect(invalidate)];
  inject(DestroyRef).onDestroy(() => stop.forEach((off) => off()));
}
