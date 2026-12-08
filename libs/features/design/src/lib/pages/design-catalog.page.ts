import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import {
  lucideArrowRight,
  lucideBan,
  lucideBanknote,
  lucideEye,
  lucideFilter,
  lucideLock,
  lucidePalette,
  lucidePanelRight,
  lucidePencil,
  lucidePrinter,
  lucideRefreshCw,
  lucideSend,
  lucideTicket,
  lucideTrash2,
  lucideUser,
  lucideUsers,
  lucideWifi,
} from '@ng-icons/lucide';
import {
  AppAppearancePanel,
  AppCard,
  AppDrawer,
  AppPage, AppPageTabs, AppSegmented,
  type AppPageAction,
  AppSplit,
  AppTab,
  type AppTabItem,
  AppTabs,
  injectUrlTab,
} from '@nova/app';
import { CatalogActions } from '../ui/catalog-actions';
import { CatalogDashboard } from '../ui/catalog-dashboard';
import { CatalogDisplay } from '../ui/catalog-display';
import { CatalogFeedback } from '../ui/catalog-feedback';
import { CatalogForms } from '../ui/catalog-forms';
import { CatalogLayout } from '../ui/catalog-layout';
import { CatalogOverlays } from '../ui/catalog-overlays';
import { CatalogTable } from '../ui/catalog-table';

const TABS: AppTabItem[] = [
  { id: 'tema', label: 'Tema', icon: 'lucidePalette' },
  { id: 'acciones', label: 'Acciones' },
  { id: 'formularios', label: 'Formularios' },
  { id: 'overlays', label: 'Overlays' },
  { id: 'feedback', label: 'Feedback' },
  { id: 'tabla', label: 'Tabla' },
  { id: 'datos', label: 'Datos y gráficas' },
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'layout', label: 'Layout' },
];

/**
 * Catálogo del kit NOVA (guía §5.2 y criterio de salida de la Fase 1).
 * Todo componente que entre a `@nova/app` se agrega aquí. La pestaña activa
 * va en la URL (`?tab=tabla`) para poder compartir el enlace.
 */
@Component({
  selector: 'nv-design-catalog-page',
  imports: [
    AppPage, AppTabs, AppTab, AppSplit, AppCard, AppDrawer, AppAppearancePanel, CatalogActions, CatalogForms,
    CatalogOverlays, CatalogFeedback, CatalogTable, CatalogDisplay, CatalogDashboard, CatalogLayout,
    AppPageTabs, AppSegmented,
  ],
  providers: [
    provideIcons({
      lucideArrowRight, lucideBan, lucideBanknote, lucideEye, lucideFilter, lucideLock, lucidePalette, lucidePanelRight,
      lucidePencil, lucidePrinter, lucideRefreshCw, lucideSend, lucideTicket, lucideTrash2, lucideUser, lucideUsers,
      lucideWifi,
    }),
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './design-catalog.page.html',
})
export class DesignCatalogPage {
  protected readonly tab = injectUrlTab(TABS.map((t) => t.id));
  protected readonly tabs = TABS;
  protected readonly appearanceOpen = signal(false);
  protected readonly vistas = [
    { value: 'uno', label: 'Etiquetas', badge: 12 },
    { value: 'dos', label: 'Soluciones', badge: 0 },
  ];
  protected readonly vista = signal('uno');

  protected readonly actions: AppPageAction[] = [
    { label: 'Apariencia', icon: 'lucidePalette', primary: true, variant: 'outline', run: () => this.appearanceOpen.set(true) },
  ];
}
