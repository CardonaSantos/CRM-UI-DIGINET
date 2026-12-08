import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { GoogleMap, MapMarker } from '@angular/google-maps';
import { AppAlert } from '../feedback/app-alert';
import { AppSkeleton } from '../feedback/app-loader';
import type { AppMapMarker } from './app-live-map';
import { GoogleMapsLoader } from './google-maps-loader';
import { tokenColor } from './map-colors';

const OPCIONES: google.maps.MapOptions = {
  mapTypeId: 'hybrid',
  clickableIcons: false,
  streetViewControl: false,
  mapTypeControl: true,
  fullscreenControl: true,
  gestureHandling: 'cooperative',
};

const TOKEN = { neutral: 'muted-foreground', primary: 'primary', success: 'success', warning: 'warning', danger: 'danger', info: 'info' };

/** Interior de `app-live-map` (se carga aparte). */
@Component({
  selector: 'app-live-map-view',
  imports: [GoogleMap, MapMarker, AppAlert, AppSkeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
  template: `
    @switch (loader.estado()) {
      @case ('sin-llave') {
        <app-alert tone="info" title="El mapa no está activo">
          Falta la llave de Google Maps en la configuración de la UI. Mientras tanto se ve la lista.
        </app-alert>
      }
      @case ('error') {
        <app-alert tone="warning" title="No se pudo cargar el mapa">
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
        <div class="bg-muted h-96 overflow-hidden rounded-xl border lg:h-128" role="region" [attr.aria-label]="ariaLabel()">
          <google-map height="100%" width="100%" [options]="opciones" (mapInitialized)="listo.set(true)">
            @for (m of markers(); track m.id) {
              <map-marker
                [position]="{ lat: m.latitud, lng: m.longitud }"
                [options]="marcas().get(m.id)!"
                [title]="m.title"
                (mapClick)="markerClick.emit(m.id)"
              />
            }
          </google-map>
        </div>
      }
    }
  `,
})
export class AppLiveMapView {
  protected readonly loader = inject(GoogleMapsLoader);
  private readonly doc = inject(DOCUMENT);
  private readonly mapa = viewChild(GoogleMap);

  readonly markers = input.required<readonly AppMapMarker[]>();
  readonly selectedId = input<number | null>(null);
  readonly fit = input(0);
  readonly ariaLabel = input('Mapa en vivo');
  readonly markerClick = output<number>();

  protected readonly opciones = OPCIONES;
  protected readonly listo = signal(false);
  private encuadrado = false;

  /** Las opciones se calculan una vez por cambio de datos, no en cada ciclo de la pantalla. */
  protected readonly marcas = computed(() => {
    const elegido = this.selectedId();
    return new Map(
      this.markers().map((m) => {
        const grande = m.id === elegido;
        const opciones: google.maps.MarkerOptions = {
          zIndex: grande ? 10 : 1,
          label: { text: m.label, color: 'white', fontWeight: '700', fontSize: '11px' },
          icon: {
            path: google.maps.SymbolPath.CIRCLE,
            scale: grande ? 19 : 15,
            fillColor: tokenColor(this.doc, TOKEN[m.tone]),
            fillOpacity: 1,
            strokeColor: 'white',
            strokeWeight: grande ? 4 : 2,
          },
        };
        return [m.id, opciones] as const;
      }),
    );
  });

  constructor() {
    void this.loader.load();
    // Encuadra al aparecer la primera marca y cuando el padre lo pide; las actualizaciones no mueven la cámara.
    effect(() => {
      const map = this.mapa()?.googleMap;
      const marcas = this.markers();
      const pedido = this.fit();
      if (!this.listo() || !map || marcas.length === 0) return;
      untracked(() => {
        if (this.encuadrado && pedido === this.ultimoPedido) return;
        this.encuadrado = true;
        this.ultimoPedido = pedido;
        const limites = new google.maps.LatLngBounds();
        marcas.forEach((m) => limites.extend({ lat: m.latitud, lng: m.longitud }));
        map.fitBounds(limites, 48);
        if (marcas.length === 1) map.setZoom(16);
      });
    });
    effect(() => {
      const map = this.mapa()?.googleMap;
      const id = this.selectedId();
      // Solo al elegir: si siguiera cada punto nuevo, el mapa pelearía con quien lo está moviendo.
      const m = untracked(() => this.markers().find((x) => x.id === id));
      if (this.listo() && map && m) map.panTo({ lat: m.latitud, lng: m.longitud });
    });
  }

  private ultimoPedido = 0;
}
