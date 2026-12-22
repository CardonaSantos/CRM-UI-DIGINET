import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, Directive, computed, contentChild, effect, inject, input, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { HlmBreadcrumbImports } from '@nova/ui/breadcrumb';
import { Breakpoints } from '../core/breakpoints';
import { AppDrawer } from '../overlay/app-drawer';
import { AppButton, type AppButtonVariant, AppIconButton } from '../primitives/app-button';
import { AppDropdownMenu, type AppMenuItem } from '../primitives/app-dropdown-menu';
import { AppNavigationHistory } from './navigation-history';

export interface AppBreadcrumb {
  label: string;
  /** Sin link = página actual. */
  link?: string;
}

/** Acción de cabecera. En móvil solo la `primary` queda visible; el resto va al menú "⋯". */
export interface AppPageAction extends AppMenuItem {
  variant?: AppButtonVariant;
  primary?: boolean;
}

/** Marca el bloque de filtros: `<nv-cliente-filters appPageFilters />`. */
@Directive({ selector: '[appPageFilters]' })
export class AppPageFilters {}

/** Marca el selector de vista de la barra: `<app-segmented appPageTabs … />`. */
@Directive({ selector: '[appPageTabs]' })
export class AppPageTabs {}

/**
 * Estructura estándar de una vista: una barra compacta (volver y migas, pestañas,
 * filtros y acciones) y el contenido. El título se ve solo junto a "volver" cuando no
 * hay migas a la vista; siempre va a la pestaña del navegador. Slots: `[appPageActions]` (contenido libre
 * extra), `[appPageTabs]`, `[appPageFilters]` y el contenido por defecto.
 */
@Component({
  selector: 'app-page',
  imports: [HlmBreadcrumbImports, NgTemplateOutlet, AppButton, AppIconButton, AppDropdownMenu, AppDrawer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.title]': 'null', class: 'mx-auto flex w-full max-w-7xl min-w-0 flex-col gap-4 p-4 md:p-5' },
  templateUrl: './app-page.html',
})
export class AppPage {
  protected readonly bp = inject(Breakpoints);
  protected readonly history = inject(AppNavigationHistory);

  readonly title = input.required<string>();
  readonly description = input<string>();
  readonly breadcrumbs = input<readonly AppBreadcrumb[]>([]);
  /** Muestra "←" (detalle, formularios): vuelve a la página anterior, o a esta ruta si se entró directo. */
  readonly backLink = input<string>();
  readonly actions = input<readonly AppPageAction[]>([]);
  /** Filtros activos: se muestra como contador en el botón móvil. */
  readonly activeFilters = input(0);

  protected readonly filters = contentChild(AppPageFilters);
  protected readonly tabs = contentChild(AppPageTabs);
  protected readonly filtersOpen = signal(false);
  protected readonly hasTrail = computed(() => !!this.backLink() || this.breadcrumbs().length > 0);
  protected readonly showCrumbs = computed(() => this.breadcrumbs().length > 0 && !this.bp.isMobile());
  protected readonly inlineFilters = computed(() => !!this.filters() && !this.bp.isMobile());

  private readonly visibleActions = computed(() => this.actions().filter((a) => !a.hidden));
  protected readonly inlineActions = computed(() => {
    const all = this.visibleActions();
    if (!this.bp.isMobile()) return all;
    const primary = all.find((a) => a.primary);
    return primary ? [primary] : [];
  });
  protected readonly menuActions = computed(() => {
    if (!this.bp.isMobile()) return [];
    return this.visibleActions().filter((a) => !this.inlineActions().includes(a));
  });
  protected readonly filtersLabel = computed(() =>
    this.activeFilters() ? `Filtros (${this.activeFilters()})` : 'Filtros',
  );

  constructor() {
    const documentTitle = inject(Title);
    effect(() => documentTitle.setTitle(`${this.title()} · DIGINET CRM`));
  }
}
