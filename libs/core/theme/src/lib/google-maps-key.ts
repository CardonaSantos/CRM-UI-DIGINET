import { InjectionToken } from '@angular/core';

/**
 * Llave de la API de mapas de Google. Vacía por omisión (mapas apagados): se escribe en
 * `environment.googleMapsApiKey` y debe estar restringida (dominio de la UI y solo «Maps JavaScript API»),
 * con cuota diaria y alertas de presupuesto en la consola de Google. Vive aquí, y no en el kit, para que el
 * arranque de la app no arrastre el código del mapa.
 */
export const GOOGLE_MAPS_API_KEY = new InjectionToken<string>('GOOGLE_MAPS_API_KEY', {
  providedIn: 'root',
  factory: () => '',
});
