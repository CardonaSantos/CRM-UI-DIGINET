import { Injectable, computed, signal } from '@angular/core';
import { decodeSession, type SessionUser } from './session';

export type AuthStatus = 'loading' | 'authenticated' | 'anonymous';

/** Una sola clave: así el par de tokens cambia de forma atómica entre pestañas. */
export const SESSION_STORAGE_KEY = 'nova:sesion';

/** Con menos vida que esto, el access token se renueva antes de usarlo. */
const EXPIRY_MARGIN_MS = 30_000;

/** Lo que devuelven `POST /auth/login-user` y `/auth/refresh`. */
export interface TokenPair {
  access_token: string;
  refresh_token: string;
  /** Segundos de vida del access token (hoy 20 min). */
  expires_in: number;
}

export interface StoredSession {
  accessToken: string;
  refreshToken: string;
  /** Calculado con el reloj del equipo a partir de `expires_in`. */
  expiresAt: number;
}

/**
 * Estado de sesión. No habla con el servidor: renovar y cerrar es trabajo de
 * `SessionService` (core/http). Hay sesión mientras exista un refresh token,
 * aunque el access token ya haya vencido.
 */
@Injectable({ providedIn: 'root' })
export class AuthStore {
  private readonly _user = signal<SessionUser | null>(null);
  private readonly _tokens = signal<StoredSession | null>(null);
  private readonly _status = signal<AuthStatus>('loading');

  readonly user = this._user.asReadonly();
  readonly tokens = this._tokens.asReadonly();
  readonly status = this._status.asReadonly();
  readonly token = computed(() => this._tokens()?.accessToken ?? null);
  readonly role = computed(() => this._user()?.rol ?? null);
  readonly isAuthenticated = computed(() => this._status() === 'authenticated');

  /** Restaura la sesión guardada. Se ejecuta en `provideAppInitializer`. */
  restore(): void {
    const stored = this.readStored();
    if (!stored || !this.adopt(stored)) this.logout();
  }

  /** Guarda un par recién emitido. Devuelve false si el backend mandó algo inválido. */
  setSession(pair: TokenPair): boolean {
    if (!pair.access_token || !pair.refresh_token || !(pair.expires_in > 0)) {
      this.logout();
      return false;
    }
    const session: StoredSession = {
      accessToken: pair.access_token,
      refreshToken: pair.refresh_token,
      expiresAt: Date.now() + pair.expires_in * 1000,
    };
    if (!this.adopt(session)) {
      this.logout();
      return false;
    }
    write(session);
    return true;
  }

  /** Toma una sesión ya guardada (arranque u otra pestaña). */
  adopt(session: StoredSession): boolean {
    // `now = 0`: la expiración del access no cierra la sesión, se renueva.
    const user = decodeSession(session.accessToken, 0);
    if (!user || !session.refreshToken) return false;
    this._tokens.set(session);
    this._user.set(user);
    this._status.set('authenticated');
    return true;
  }

  /** Lo guardado ahora (puede haberlo cambiado otra pestaña). */
  readStored(): StoredSession | null {
    try {
      const raw = localStorage.getItem(SESSION_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as StoredSession) : null;
    } catch {
      // Sin almacenamiento o con basura: manda lo que haya en memoria.
      return this._tokens();
    }
  }

  isExpiring(): boolean {
    const tokens = this._tokens();
    return !!tokens && tokens.expiresAt - Date.now() <= EXPIRY_MARGIN_MS;
  }

  /** Borra la sesión solo en este navegador. Para cerrarla usa `SessionService.logout()`. */
  logout(): void {
    write(null);
    this._tokens.set(null);
    this._user.set(null);
    this._status.set('anonymous');
  }
}

function write(session: StoredSession | null): void {
  try {
    if (session) localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    else localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // Storage no disponible: la sesión dura lo que dure la pestaña.
  }
}
