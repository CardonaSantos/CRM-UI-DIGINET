import { type Signal, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { Authorization } from '@nova/core/auth';
import { filter, map } from 'rxjs';
import { NAV, type NavItem, activeNavItem, filterNav } from './nav';

/** Señal con la opción del menú en la que está el usuario. */
export function injectActiveNav(): Signal<NavItem | null> {
  const router = inject(Router);
  const authz = inject(Authorization);
  const url = toSignal(
    router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => router.url),
    ),
    { initialValue: router.url },
  );
  return computed(() => activeNavItem(url(), filterNav(NAV, authz.can)));
}
