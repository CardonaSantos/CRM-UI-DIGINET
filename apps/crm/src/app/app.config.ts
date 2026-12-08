import {
  type ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter, withComponentInputBinding, withRouterConfig } from '@angular/router';
import { QueryClient, provideTanStackQuery } from '@tanstack/angular-query';
import { provideAppKit } from '@nova/app';
import { AuthStore } from '@nova/core/auth';
import { SessionService, provideCoreHttp } from '@nova/core/http';
import { GOOGLE_MAPS_API_KEY, ThemeService } from '@nova/core/theme';
import { toApiError } from '@nova/shared/util';
import { environment } from '../environments/environment';
import { appRoutes } from './app.routes';

/** Un rechazo del servidor (4xx) no cambia por repetirlo: solo se reintentan fallos de red o 5xx. */
function retryOnServerError(failures: number, error: unknown): boolean {
  const { status } = toApiError(error);
  return failures < 1 && (status === 0 || status >= 500);
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // 'computed': si un guard cancela un "atrás", el historial del navegador queda como estaba.
    provideRouter(appRoutes, withComponentInputBinding(), withRouterConfig({ canceledNavigationResolution: 'computed' })),
    provideCoreHttp(environment.apiBaseUrl),
    provideTanStackQuery(
      () =>
        new QueryClient({
          defaultOptions: {
            queries: { staleTime: 30_000, retry: retryOnServerError, refetchOnWindowFocus: false },
            mutations: { retry: 0 },
          },
        }),
    ),
    provideAppKit(),
    { provide: GOOGLE_MAPS_API_KEY, useValue: environment.googleMapsApiKey },
    // La sesión y el tema se resuelven antes de evaluar los guards (sin parpadeo de "Cargando").
    provideAppInitializer(() => {
      inject(AuthStore).restore();
      inject(SessionService); // escucha los cambios de sesión de otras pestañas
      inject(ThemeService);
    }),
  ],
};
