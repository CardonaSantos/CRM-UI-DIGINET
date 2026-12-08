/// <reference types="google.maps" />
import { DOCUMENT, Injectable, inject, signal } from '@angular/core';
import { GOOGLE_MAPS_API_KEY } from '@nova/core/theme';

export type GoogleMapsEstado = 'sin-llave' | 'cargando' | 'listo' | 'error';

/**
 * Carga el script de Google Maps una sola vez y solo cuando una pantalla pide un mapa: cada carga del script con un
 * mapa cuenta para la factura, así que nada se carga al arrancar la app. No llama a Geocoding, Directions ni Roads.
 */
@Injectable({ providedIn: 'root' })
export class GoogleMapsLoader {
  private readonly doc = inject(DOCUMENT);
  private readonly key = inject(GOOGLE_MAPS_API_KEY).trim();
  private promesa: Promise<void> | null = null;

  readonly estado = signal<GoogleMapsEstado>(this.key ? 'cargando' : 'sin-llave');
  /** Motivo técnico del último fallo, para mostrarlo en el aviso. */
  readonly detalle = signal('');

  load(): Promise<void> {
    if (!this.key) return Promise.resolve();
    this.promesa ??= this.inyectar();
    return this.promesa;
  }

  private async inyectar(): Promise<void> {
    const win = this.doc.defaultView as (Window & { google?: typeof google }) | null;
    if (!win) return;
    // Google llama a esta función cuando rechaza la llave (dominio no permitido, cuota agotada, API no habilitada).
    (win as unknown as Record<string, unknown>)['gm_authFailure'] = () => {
      this.detalle.set('Google rechazó la llave (gm_authFailure): revisa facturación, API habilitada y restricciones.');
      this.estado.set('error');
    };
    try {
      if (!win.google?.maps?.Map) {
        await new Promise<void>((ok, fail) => {
          (win as unknown as Record<string, unknown>)['__novaGoogleMapsListo'] = () => ok();
          const script = this.doc.createElement('script');
          script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(this.key)}&v=weekly&callback=__novaGoogleMapsListo`;
          script.async = true;
          script.onerror = () => fail(new Error('No se pudo cargar Google Maps'));
          this.doc.head.appendChild(script);
        });
      }
      if (this.estado() === 'cargando') this.estado.set('listo');
    } catch (e) {
      console.error('[Google Maps]', e);
      this.detalle.set(e instanceof Error ? e.message : String(e));
      this.promesa = null; // permite reintentar al volver a abrir la pantalla
      this.estado.set('error');
    }
  }
}
