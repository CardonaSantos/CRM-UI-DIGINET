import { HttpErrorResponse, type HttpEvent, type HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { inject, isDevMode } from '@angular/core';
import { AppToast } from '@nova/app';
import { AuthStore } from '@nova/core/auth';
import { describeError, toApiError } from '@nova/shared/util';
import { type Observable, catchError, from, of, switchMap, tap, throwError } from 'rxjs';
import { API_BASE_URL } from './api-base-url';
import { PASSWORD_CONFIRMATION, PUBLIC_REQUEST, SKIP_ERROR_TOAST } from './http-context';
import { SessionService, sessionExpiredError } from './session.service';

const isUnauthorized = (error: unknown) => error instanceof HttpErrorResponse && error.status === 401;
const fail = (error: unknown) => throwError(() => error);

/**
 * Agrega el Bearer a las peticiones al backend y mantiene viva la sesión:
 * renueva antes de que venza y, ante un 401, renueva y reintenta una vez.
 * (Un 401 lo da el guard antes de ejecutar nada, así que reintentar es seguro.)
 */
export const authTokenInterceptor: HttpInterceptorFn = (req, next) => {
  const store = inject(AuthStore);
  if (!req.url.startsWith(inject(API_BASE_URL)) || req.context.get(PUBLIC_REQUEST) || !store.token()) {
    return next(req);
  }

  const session = inject(SessionService);
  const send = () => next(req.clone({ setHeaders: { Authorization: `Bearer ${store.token()}` } }));
  const ready$: Observable<unknown> = store.isExpiring()
    ? from(session.refresh()).pipe(catchError((e: unknown) => fail(isUnauthorized(e) ? sessionExpiredError() : e)))
    : of(null);

  return ready$.pipe(
    switchMap(() => {
      const sentToken = store.token();
      return send().pipe(
        catchError((error: unknown): Observable<HttpEvent<unknown>> => {
          if (!isUnauthorized(error) || req.context.get(PASSWORD_CONFIRMATION)) return fail(error);

          // Si otra petición ya renovó, basta reintentar con el token nuevo.
          const renewed$: Observable<unknown> =
            store.token() && store.token() !== sentToken ? of(null) : from(session.refresh());

          return renewed$.pipe(
            catchError((e: unknown) => fail(isUnauthorized(e) ? error : e)),
            switchMap(() =>
              send().pipe(
                catchError((retryError: unknown) => {
                  if (isUnauthorized(retryError)) session.end();
                  return fail(retryError);
                }),
              ),
            ),
          );
        }),
      );
    }),
  );
};

/**
 * Toast único de errores: muestra el `message` del servidor, con el tono según
 * `describeError`. Se desactiva con `SKIP_ERROR_TOAST`.
 */
export const errorToastInterceptor: HttpInterceptorFn = (req, next) => {
  const toast = inject(AppToast);
  return next(req).pipe(
    catchError((error: unknown) => {
      if (!req.context.get(SKIP_ERROR_TOAST)) {
        const apiError = toApiError(error);
        const view = describeError(apiError);
        toast[view.level](view.title, view.description, `${apiError.codigo}:${apiError.message}`);
      }
      return fail(error);
    }),
  );
};

/** En descargas (`responseType: 'blob'`) el error llega como Blob: se vuelve a leer como JSON. */
export const blobErrorInterceptor: HttpInterceptorFn = (req, next) =>
  next(req).pipe(
    catchError((error: unknown) => {
      if (!(error instanceof HttpErrorResponse) || !(error.error instanceof Blob)) return fail(error);
      const { status, statusText, headers, url } = error;
      return from(readJson(error.error)).pipe(
        switchMap((body) =>
          fail(new HttpErrorResponse({ error: body, status, statusText, headers, url: url ?? undefined })),
        ),
      );
    }),
  );

/** `FileReader` y no `blob.text()`, que jsdom no implementa. Un cuerpo ilegible queda en null. */
function readJson(blob: Blob): Promise<unknown> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        resolve(JSON.parse(String(reader.result)));
      } catch {
        resolve(null);
      }
    };
    reader.onerror = () => resolve(null);
    reader.readAsText(blob);
  });
}

/**
 * Logging seguro (mismo criterio que `axiosClientCrm.ts` de producción):
 * solo método, endpoint relativo sin query, status y duración.
 * Nunca registra headers, body ni tokens. Solo se activa en desarrollo.
 */
export const loggingInterceptor: HttpInterceptorFn = (req, next) => {
  if (!isDevMode()) return next(req);

  const start = performance.now();
  const endpoint = safeEndpoint(req.url);
  const elapsed = () => `(${Math.round(performance.now() - start)} ms)`;

  return next(req).pipe(
    tap({
      next: (event) => {
        if (event instanceof HttpResponse) console.debug(`✅ [CRM] ${event.status} ${req.method} ${endpoint} ${elapsed()}`);
      },
      error: (error: unknown) => {
        const status = error instanceof HttpErrorResponse && error.status ? `HTTP ${error.status}` : 'Error de red';
        console.debug(`⛔ [CRM] ${status} ${req.method} ${endpoint} ${elapsed()}`);
      },
    }),
  );
};

/** Solo el pathname: nunca protocolo, dominio, puerto ni query params. */
export function safeEndpoint(url: string): string {
  try {
    return new URL(url, 'http://local.invalid').pathname || '/';
  } catch {
    return url.split('?')[0] || '[endpoint desconocido]';
  }
}
