import { ChangeDetectionStrategy, Component, computed, viewChild } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucidePencil, lucideTrash2 } from '@ng-icons/lucide';
import { AppPage, type AppPageAction, AppPageTabs, AppSegmented, injectUrlTab } from '@nova/app';
import { EtiquetasPanel } from '../ui/etiquetas-panel';
import { SolucionesPanel } from '../ui/soluciones-panel';

const VISTAS = [
  { value: 'etiquetas', label: 'Etiquetas' },
  { value: 'soluciones', label: 'Soluciones' },
] as const;

@Component({
  selector: 'nv-categorias-list-page',
  imports: [AppPage, AppPageTabs, AppSegmented, EtiquetasPanel, SolucionesPanel],
  providers: [provideIcons({ lucidePencil, lucideTrash2 })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page
      title="Categorías de soporte"
      backLink="/"
      [breadcrumbs]="[{ label: 'Categorías de soporte' }]"
      [actions]="acciones()"
    >
      <app-segmented
        appPageTabs
        ariaLabel="Tipo de categoría"
        [options]="vistas"
        [value]="tab.value()"
        (valueChange)="tab.set($event)"
      />
      <!-- Solo la vista activa pide sus datos. -->
      @if (tab.value() === 'etiquetas') {
        <nv-etiquetas-panel />
      } @else {
        <nv-soluciones-panel />
      }
    </app-page>
  `,
})
export class CategoriasListPage {
  protected readonly vistas = VISTAS;
  protected readonly tab = injectUrlTab(VISTAS.map((v) => v.value));

  private readonly etiquetas = viewChild(EtiquetasPanel);
  private readonly soluciones = viewChild(SolucionesPanel);

  protected readonly acciones = computed<readonly AppPageAction[]>(() => [
    {
      label: this.tab.value() === 'etiquetas' ? 'Nueva etiqueta' : 'Nueva solución',
      icon: 'lucidePlus',
      primary: true,
      run: () => (this.etiquetas() ?? this.soluciones())?.abrir(null),
    },
  ]);
}
