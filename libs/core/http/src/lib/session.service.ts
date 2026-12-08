import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { DestroyRef, Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthStore, SESSION_STORAGE_KEY, type TokenPair } from '@nova/core/auth';
import { API_ERROR_CODE, SESSION_ENDED_NAVIGATION, toApiError } from '@nova/shared/util';
import { QueryClient } from '@tanstack/angular-query';
import { lastValueFrom } from 'rxjs';
import { API_BASE_URL } from './api-base-url';
import { publicRequest, skipErrorToast } from './http-context';

const REFRESH_LOCK = 'nova:auth-refresh';

export const sessionExpiredError = () =>
  new HttpErrorResponse({
    status: 401,
    error: { codigo: API_ERROR_CODE.NO_AUTENTICADO, message: 'Tu sesión no es válida o expiró. Inicia sesión de nuevo.' },
  });

/**
 * Ciclo de vida de la sesión contra el servidor.
 *
 * El refresh token rota en cada uso y presentar uno ya usado (pasados 30 s)
 * revoca la sesión entera. Por eso solo hay una renovación en vuelo por
 * pestaña y un candado del navegador entre pestañas.
 */
@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly http = inject(HttpClient);
  private readonly store = inject(AuthStore);
  private readonly router = inject(Router);
  private readonly queryClient = inject(QueryClient, { optional: true });
  private readonly base = `${inject(API_BASE_URL)}/auth`;
  private inFlight: Promise<void> | null = null;

  constructor() {
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === SESSION_STORAGE_KEY) this.syncWithOtherTabs();
    };
    window.addEventListener('storage', onStorage);
    inject(DestroyRef).onDestroy(() => window.removeEventListener('storage', onStorage));
  }

  /** Renueva el par de tokens. Si el servidor lo rechaza, cierra la sesión y lanza. */
  refresh(): Promise<void> {
    this.inFlight ??= withLock(() => this.rotate()).finally(() => (this.inFlight = null));
    return this.inFlight;
  }

  /** Revoca la sesión en el servidor y limpia el navegador, aunque falle la red. */
  async logout(): Promise<void> {
    try {
      if (this.store.tokens()) {
        await lastValueFrom(this.http.post(`${this.base}/logout`, {}, { context: skipErrorToast() }));
      }
    } catch {
      // Sin respuesta, la sesión del servidor expira sola por inactividad.
    } finally {
      this.end(false);
    }
  }

  /** Cierre local: datos en caché fuera y al login. */
  end(keepDestination = true): void {
    const wasAuthenticated = this.store.isAuthenticated();
    const redirect = this.router.url;
    this.store.logout();
    this.queryClient?.clear();
    if (wasAuthenticated) {
      const queryParams = keepDestination ? { redirect } : undefined;
      void this.router.navigate(['/login'], { queryParams, info: SESSION_ENDED_NAVIGATION });
    }
  }

  private async rotate(): Promise<void> {
    const mine = this.store.tokens();
    const stored = this.store.readStored();
    if (!mine || !stored) {
      this.end();
      throw sessionExpiredError();
    }
    // Otra pestaña ya renovó mientras esperábamos el candado.
    if (stored.refreshToken !== mine.refreshToken && this.store.adopt(stored) && !this.store.isExpiring()) return;

    const { refreshToken } = stored;
    try {
      const pair = await lastValueFrom(
        this.http.post<TokenPair>(
          `${this.base}/refresh`,
          { refresh_token: refreshToken },
          { context: publicRequest(skipErrorToast()) },
        ),
      );
      if (!this.store.setSession(pair)) {
        this.end();
        throw sessionExpiredError();
      }
    } catch (error) {
      // Red caída, 429 o 500: la sesión sigue siendo válida.
      if (toApiError(error).status !== 401) throw error;
      const latest = this.store.readStored();
      if (latest && latest.refreshToken !== refreshToken && this.store.adopt(latest)) return;
      this.end();
      throw error;
    }
  }

  private syncWithOtherTabs(): void {
    const stored = this.store.readStored();
    if (!stored) {
      this.end();
      return;
    }
    const previous = this.store.user()?.id;
    if (this.store.adopt(stored) && previous && this.store.user()?.id !== previous) this.queryClient?.clear();
  }
}

/** `navigator.locks` serializa entre pestañas; sin él basta la promesa en vuelo. */
function withLock(task: () => Promise<void>): Promise<void> {
  const locks = typeof navigator === 'undefined' ? undefined : navigator.locks;
  return locks ? locks.request(REFRESH_LOCK, task).then(() => undefined) : task();
}
