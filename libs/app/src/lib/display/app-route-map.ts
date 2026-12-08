import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { AppSkeleton } from '../feedback/app-loader';
import { AppRouteMapView } from './app-route-map-view';

export interface AppMapPoint {
  readonly latitud: number;
  readonly longitud: number;
}

/**
 * Recorrido de puntos sobre un mapa de Google: línea con flechas, «A» al inicio, «B» al final y el punto elegido.
 * La librería de mapas pesa unos 280 kB y casi ninguna pantalla la usa: el interior va en `@defer`, así que solo se
 * descarga (y solo se pide el script de Google) cuando un mapa aparece en pantalla. Ver `AppRouteMapView`.
 */
@Component({
  selector: 'app-route-map',
  imports: [AppRouteMapView, AppSkeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
  template: `
    @defer {
      <app-route-map-view [points]="points()" [selected]="selected()" [ariaLabel]="ariaLabel()" />
    } @placeholder {
      <app-skeleton shape="block" [lines]="4" />
    }
  `,
})
export class AppRouteMap {
  /** En orden de captura. */
  readonly points = input.required<readonly AppMapPoint[]>();
  readonly selected = input<AppMapPoint | null>(null);
  readonly ariaLabel = input('Recorrido en el mapa');
}
