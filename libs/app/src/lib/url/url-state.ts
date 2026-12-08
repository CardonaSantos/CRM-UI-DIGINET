import { Injectable, type Signal, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, type ParamMap, Router } from '@angular/router';
import type { UrlSchema, UrlValues } from './url-params';

type QueryChanges = Record<string, string | string[] | null>;

/**
 * Único escritor de query params. Junta los cambios del mismo ciclo en una sola
 * navegación (si no, la segunda cancela a la primera y se pierde un filtro).
 * Usa `replaceUrl`: filtrar no llena el historial.
 */
@Injectable({ providedIn: 'root' })
export class UrlQueryWriter {
  private readonly router = inject(Router);
  private readonly _pending = signal<QueryChanges>({});
  private scheduled = false;

  /** Cambios aún no reflejados en la URL: se leen como si ya estuvieran. */
  readonly pending = this._pending.asReadonly();

  write(changes: QueryChanges): void {
    this._pending.update((p) => ({ ...p, ...changes }));
    if (this.scheduled) return;
    this.scheduled = true;
    queueMicrotask(() => void this.flush());
  }

  private async flush(): Promise<void> {
    this.scheduled = false;
    const sent = this._pending();
    await this.router.navigate([], { queryParams: sent, queryParamsHandling: 'merge', replaceUrl: true });
    this._pending.update((p) => Object.fromEntries(Object.entries(p).filter(([key, value]) => sent[key] !== value)));
  }
}

export interface UrlState<S extends UrlSchema> {
  value: Signal<UrlValues<S>>;
  patch(changes: Partial<UrlValues<S>>): void;
  /** Vuelve al valor por defecto (todas las claves, o las indicadas). */
  reset(keys?: readonly (keyof S & string)[]): void;
}

function injectQueryReader(): (key: string) => string[] {
  const writer = inject(UrlQueryWriter);
  const params = toSignal(inject(ActivatedRoute).queryParamMap, { requireSync: true }) as Signal<ParamMap>;
  return (key) => {
    const pending = writer.pending();
    if (!(key in pending)) return params().getAll(key);
    const value = pending[key];
    return value === null ? [] : [value].flat();
  };
}

/**
 * Estado tipado en la URL: sobrevive a recargar, compartir y volver.
 * Las claves son las del servidor, así el valor sirve de consulta.
 * Se llama en el contexto de inyección de la página enrutada.
 */
export function injectUrlState<S extends UrlSchema>(schema: S): UrlState<S> {
  const read = injectQueryReader();
  const writer = inject(UrlQueryWriter);
  const value = computed(
    () => Object.fromEntries(Object.entries(schema).map(([key, p]) => [key, p.parse(read(key))])) as UrlValues<S>,
  );

  return {
    value,
    patch: (changes) =>
      writer.write(
        Object.fromEntries(Object.entries(changes).map(([key, v]) => [key, schema[key].format(v)])),
      ),
    reset: (keys = Object.keys(schema)) => writer.write(Object.fromEntries(keys.map((key) => [key, null]))),
  };
}

export interface UrlTabState<T extends string> {
  value: Signal<T>;
  set(tab: string | undefined): void;
}

/** Lo que pertenece a la lista de una pestaña y no debe pasar a otra. */
const LIST_KEYS = ['page', 'search', 'sortBy', 'sortDir'];

/**
 * Pestaña activa en `?tab=`:
 * `<app-tabs [tabs]="tabs" [value]="tab.value()" (valueChange)="tab.set($event)">`.
 */
export function injectUrlTab<T extends string>(ids: readonly T[], param = 'tab'): UrlTabState<T> {
  const read = injectQueryReader();
  const writer = inject(UrlQueryWriter);
  const value = computed(() => ids.find((id) => id === read(param)[0]) ?? ids[0]);

  return {
    value,
    set: (tab) => {
      if (!tab || tab === value()) return;
      writer.write({
        ...Object.fromEntries(LIST_KEYS.map((key) => [key, null])),
        [param]: tab === ids[0] ? null : tab,
      });
    },
  };
}
