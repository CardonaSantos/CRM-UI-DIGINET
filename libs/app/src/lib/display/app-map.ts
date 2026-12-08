import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { DomSanitizer, type SafeResourceUrl } from '@angular/platform-browser';

const valida = (n: number | null | undefined): n is number => typeof n === 'number' && Number.isFinite(n);

/**
 * Mapa de un punto (Google Maps incrustado en vista satélite, sin llave ni dependencias). Pide la ubicación con latitud y
 * longitud; con una fuera de rango o ausente no pinta nada (quien lo usa muestra su propio aviso).
 * Para rutas y mapas con varias marcas hará falta `@angular/google-maps` y una llave (K16).
 */
@Component({
  selector: 'app-map',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
  template: `
    @if (src(); as url) {
      <iframe
        class="bg-muted h-72 w-full rounded-xl border md:h-96"
        [src]="url"
        [title]="title()"
        loading="lazy"
        referrerpolicy="no-referrer-when-downgrade"
        allowfullscreen
      ></iframe>
    }
  `,
})
export class AppMap {
  private readonly sanitizer = inject(DomSanitizer);

  readonly latitud = input<number | null | undefined>();
  readonly longitud = input<number | null | undefined>();
  readonly zoom = input(16);
  readonly title = input('Mapa');

  /** Solo números dentro de rango entran en la URL: nada de lo que se escribe llega ahí. */
  protected readonly src = computed<SafeResourceUrl | null>(() => {
    const lat = this.latitud();
    const lng = this.longitud();
    if (!valida(lat) || !valida(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
    const z = Math.min(21, Math.max(1, Math.round(this.zoom())));
    return this.sanitizer.bypassSecurityTrustResourceUrl(`https://maps.google.com/maps?q=${lat},${lng}&z=${z}&t=k&output=embed`);
  });
}
