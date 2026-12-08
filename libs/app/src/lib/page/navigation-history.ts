import { Location } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, NavigationStart, Router } from '@angular/router';

/**
 * Pila de las páginas visitadas dentro de la app, para que "volver" regrese a
 * la lista tal como estaba (filtros y página incluidos). Si se entró directo
 * por un enlace, usa la ruta de respaldo. Se crea al arrancar (`provideAppKit`).
 */
@Injectable({ providedIn: 'root' })
export class AppNavigationHistory {
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly stack: string[] = [];
  private pop = false;
  private replace = false;

  constructor() {
    this.router.events.pipe(takeUntilDestroyed()).subscribe((event) => {
      if (event instanceof NavigationStart) {
        this.pop = event.navigationTrigger === 'popstate';
        this.replace = !!this.router.currentNavigation()?.extras.replaceUrl;
      } else if (event instanceof NavigationEnd) {
        this.record(event.urlAfterRedirects);
      }
    });
  }

  /** Vuelve a la página anterior de la app, o a `fallback` si no la hay. */
  back(fallback: string): void {
    const previous = this.stack.at(-2);
    if (previous && !previous.startsWith('/login')) this.location.back();
    else void this.router.navigateByUrl(fallback, { replaceUrl: true });
  }

  private record(url: string): void {
    if (this.pop && this.stack.at(-2) === url) this.stack.pop();
    else if (this.replace && this.stack.length) this.stack[this.stack.length - 1] = url;
    else this.stack.push(url);
  }
}
