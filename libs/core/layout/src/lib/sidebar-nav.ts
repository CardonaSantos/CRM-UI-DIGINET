import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon } from '@ng-icons/core';
import { Authorization } from '@nova/core/auth';
import { injectActiveNav } from './active-nav';
import { NAV, type NavItem, filterNav } from './nav';

/** Menú lateral generado desde NAV + permisos del usuario. */
@Component({
  selector: 'nv-sidebar-nav',
  imports: [RouterLink, NgIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  templateUrl: './sidebar-nav.html',
})
export class SidebarNav {
  private readonly authz = inject(Authorization);
  protected readonly items = computed(() => filterNav(NAV, this.authz.can));
  protected readonly active = injectActiveNav();

  protected linkClass(item: NavItem): string {
    return item.path === this.active()?.path
      ? 'bg-primary-soft text-primary-soft-foreground font-medium'
      : 'hover:bg-sidebar-accent';
  }

  protected hasActive(item: NavItem): boolean {
    return !!item.children?.some((child) => child.path === this.active()?.path);
  }
}
