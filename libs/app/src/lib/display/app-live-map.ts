import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { AppSkeleton } from '../feedback/app-loader';
import { AppLiveMapView } from './app-live-map-view';
import type { AppTone } from '../core/tone';

export interface AppMapMarker {
  /** Identifica la marca: al cambiar `latitud` o `longitud` de la misma `id`, la marca se mueve. */
  readonly id: number;
  readonly latitud: number;
  readonly longitud: number;
  /** Una o dos letras dentro de la marca. */
  readonly label: string;
  readonly tone: AppTone;
  readonly title: string;
}

/**
 * Mapa con varias marcas que se mueven (técnicos en campo). Como `app-route-map`: una sola instancia del mapa, la
 * librería y el script de Google solo cargan al mostrarse (`@defer`), y mover una marca nunca crea otro mapa.
 * Encuadra todas las marcas al aparecer la primera vez y cuando `fit` cambia; después respeta lo que el usuario haga.
 */
@Component({
  selector: 'app-live-map',
  imports: [AppLiveMapView, AppSkeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
  template: `
    @defer {
      <app-live-map-view
        [markers]="markers()"
        [selectedId]="selectedId()"
        [fit]="fit()"
        [ariaLabel]="ariaLabel()"
        (markerClick)="markerClick.emit($event)"
      />
    } @placeholder {
      <app-skeleton shape="block" [lines]="4" />
    }
  `,
})
export class AppLiveMap {
  readonly markers = input.required<readonly AppMapMarker[]>();
  readonly selectedId = input<number | null>(null);
  /** Súbelo en uno para volver a encuadrar todas las marcas. */
  readonly fit = input(0);
  readonly ariaLabel = input('Mapa en vivo');
  readonly markerClick = output<number>();
}
