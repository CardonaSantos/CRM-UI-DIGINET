import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  computed,
  effect,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { GoogleMap, MapMarker, MapPolyline } from '@angular/google-maps';
import { AppAlert } from '../feedback/app-alert';
import { AppSkeleton } from '../feedback/app-loader';
import { GoogleMapsLoader } from './google-maps-loader';
import { tokenColor } from './map-colors';

import type { AppMapPoint } from './app-route-map';

const OPCIONES: google.maps.MapOptions = {
  // Satélite con etiquetas de calles y lugares.
  mapTypeId: 'hybrid',
  clickableIcons: false,
  streetViewControl: false,
  mapTypeControl: true,
  fullscreenControl: true,
  // Con una sola mano el scroll mueve la página, no el mapa: dos dedos o Ctrl + rueda para acercar.
  gestureHandling: 'cooperative',
};

/**
 * Interior de `app-route-map` (se carga aparte, ver allí). Recorrido de puntos sobre un mapa de Google: una línea con flechas que los une, «A» al inicio, «B» al final y una
 * marca para el punto elegido. Hay UNA sola instancia del mapa: cambiar los puntos o el elegido solo mueve la línea y
 * las marcas, nunca crea otro mapa (cada creación es una carga facturable). Sin llave o con la llave rechazada, muestra
 * un aviso y quien lo usa conserva su tabla.
 */
@Component({
  selector: 'app-route-map-view',
  imports: [GoogleMap, MapPolyline, MapMarker, AppAlert, AppSkeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
  template: `
    @switch (loader.estado()) {
      @case ('sin-llave') {
        <app-alert tone="info" [title]="'El mapa no está activo'">
          Falta la llave de Google Maps en la configuración de la UI. Mientras tanto se ve la lista de puntos.
        </app-alert>
      }
      @case ('error') {
        <app-alert tone="warning" [title]="'No se pudo cargar el mapa'">
          Google rechazó la llave o no respondió. Revisa que el dominio esté permitido y que no se haya agotado la cuota
          diaria.
          @if (loader.detalle(); as motivo) {
            <br /><span class="text-xs">Detalle: {{ motivo }}</span>
          }
        </app-alert>
      }
      @case ('cargando') {
        <app-skeleton shape="block" [lines]="4" />
      }
      @default {
        <div class="bg-muted h-80 overflow-hidden rounded-xl border md:h-96" role="img" [attr.aria-label]="ariaLabel()">
          <google-map height="100%" width="100%" [options]="opciones" (mapInitialized)="listo.set(true)">
            @if (ruta().length > 1) {
              <map-polyline [path]="ruta()" [options]="linea()" />
            }
            @if (ruta().length > 0) {
              <map-marker [position]="ruta()[0]" [options]="marcaA()" title="Inicio" />
            }
            @if (ruta().length > 1) {
              <map-marker [position]="ruta()[ruta().length - 1]" [options]="marcaB()" title="Último punto" />
            }
            @if (elegido(); as p) {
              <map-marker [position]="p" title="Punto elegido" />
            }
          </google-map>
        </div>
      }
    }
  `,
})
export class AppRouteMapView {
  protected readonly loader = inject(GoogleMapsLoader);
  private readonly doc = inject(DOCUMENT);
  private readonly mapa = viewChild(GoogleMap);

  /** En orden de captura. */
  readonly points = input.required<readonly AppMapPoint[]>();
  readonly selected = input<AppMapPoint | null>(null);
  readonly ariaLabel = input('Recorrido en el mapa');

  protected readonly opciones = OPCIONES;
  protected readonly listo = signal(false);

  protected readonly ruta = computed<google.maps.LatLngLiteral[]>(() =>
    this.points().map((p) => ({ lat: p.latitud, lng: p.longitud })),
  );
  protected readonly elegido = computed<google.maps.LatLngLiteral | null>(() => {
    const p = this.selected();
    return p ? { lat: p.latitud, lng: p.longitud } : null;
  });
  protected readonly linea = computed<google.maps.PolylineOptions>(() => {
    const color = this.color();
    return {
      strokeColor: color,
      strokeOpacity: 0.9,
      strokeWeight: 4,
      icons: [
        {
          icon: { path: google.maps.SymbolPath.FORWARD_CLOSED_ARROW, scale: 2.5, strokeColor: color, fillColor: color, fillOpacity: 1 },
          offset: '60px',
          repeat: '140px',
        },
      ],
    };
  });

  /**
   * «A» (verde, grande) y «B» (rojo, más chica y encima): si el recorrido termina donde empezó, la «B» queda dentro
   * del aro de la «A» y las dos se leen.
   */
  protected readonly marcaA = computed<google.maps.MarkerOptions>(() => this.marca('A', 'success', 15, 1));
  protected readonly marcaB = computed<google.maps.MarkerOptions>(() => this.marca('B', 'danger', 10, 2));

  constructor() {
    // El script se pide cuando el mapa se muestra por primera vez, no al arrancar la app.
    void this.loader.load();
    // Encuadra todo el recorrido cuando cambian los puntos (no con cada selección).
    effect(() => {
      const map = this.mapa()?.googleMap;
      const ruta = this.ruta();
      if (!this.listo() || !map || ruta.length === 0) return;
      const limites = new google.maps.LatLngBounds();
      ruta.forEach((p) => limites.extend(p));
      map.fitBounds(limites, 40);
      // Con un solo punto fitBounds acerca al máximo: se deja a una distancia de calle.
      if (ruta.length === 1) map.setZoom(17);
    });
    effect(() => {
      const map = this.mapa()?.googleMap;
      const punto = this.elegido();
      if (this.listo() && map && punto) map.panTo(punto);
    });
  }

  private marca(letra: string, token: string, escala: number, zIndex: number): google.maps.MarkerOptions {
    return {
      zIndex,
      label: { text: letra, color: 'white', fontWeight: '700', fontSize: '12px' },
      icon: {
        path: google.maps.SymbolPath.CIRCLE,
        scale: escala,
        fillColor: this.color(token),
        fillOpacity: 1,
        strokeColor: 'white',
        strokeWeight: 2,
      },
    };
  }

  private color(token = 'primary'): string {
    return tokenColor(this.doc, token);
  }
}
