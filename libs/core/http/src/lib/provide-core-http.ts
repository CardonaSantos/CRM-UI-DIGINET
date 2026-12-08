import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { type EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { API_BASE_URL } from './api-base-url';
import { authTokenInterceptor, blobErrorInterceptor, errorToastInterceptor, loggingInterceptor } from './interceptors';

/**
 * HttpClient + interceptores del CRM. El orden importa: el toast va por fuera
 * del token para no avisar de un 401 que se resuelve renovando la sesión.
 */
export function provideCoreHttp(apiBaseUrl: string): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: API_BASE_URL, useValue: apiBaseUrl.replace(/\/+$/, '') },
    provideHttpClient(withFetch(), withInterceptors([loggingInterceptor, errorToastInterceptor, authTokenInterceptor, blobErrorInterceptor])),
  ]);
}
