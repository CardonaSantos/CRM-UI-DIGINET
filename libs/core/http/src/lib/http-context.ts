import { HttpContext, HttpContextToken } from '@angular/common/http';

/** Desactiva el toast global de error para una petición que maneja su error localmente. */
export const SKIP_ERROR_TOAST = new HttpContextToken<boolean>(() => false);

/** Rutas sin sesión (login, refresh): sin Bearer ni renovación. */
export const PUBLIC_REQUEST = new HttpContextToken<boolean>(() => false);

/**
 * La petición lleva la contraseña del usuario (acciones sensibles). Ahí un 401
 * significa "contraseña incorrecta": no se reintenta ni se cierra la sesión.
 */
export const PASSWORD_CONFIRMATION = new HttpContextToken<boolean>(() => false);

export const skipErrorToast = (context = new HttpContext()) => context.set(SKIP_ERROR_TOAST, true);
export const publicRequest = (context = new HttpContext()) => context.set(PUBLIC_REQUEST, true);
export const passwordConfirmation = (context = new HttpContext()) => context.set(PASSWORD_CONFIRMATION, true);
