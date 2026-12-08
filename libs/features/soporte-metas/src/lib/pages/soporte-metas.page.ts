import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { lucidePlus } from '@ng-icons/lucide';
import { AppMonthPicker, AppPage, type AppPageAction, AppPageFilters, AppPageTabs, AppSegmented, injectUrlList, injectUrlState, injectUrlTab, urlMonth } from '@nova/app';
import { injectInvalidateOn } from '@nova/core/realtime';
import { ticketsKeys } from '@nova/core/tickets';
import { fromMonthString, toMonthString } from '@nova/shared/util';
import { soporteMetasKeys } from '../data-access/soporte-metas.queries';
import { MetaFiltros } from '../ui/meta-filtros';
import { metaFiltros } from '../ui/meta-lista';
import { MetasPanel } from '../ui/metas-panel';
import { MetricasPanel } from '../ui/metricas-panel';

const TITULO = 'Metas de soporte';

const VISTAS = [
  { value: 'metas', label: 'Metas' },
  { value: 'metricas', label: 'Métricas' },
] as const;

type Vista = (typeof VISTAS)[number]['value'];

@Component({
  selector: 'nv-soporte-metas-page',
  imports: [AppPage, AppPageTabs, AppPageFilters, AppSegmented, AppMonthPicker, MetaFiltros, MetasPanel, MetricasPanel],
  providers: [provideIcons({ lucidePlus })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page [title]="titulo" backLink="/" [breadcrumbs]="migas" [actions]="acciones()" [activeFilters]="filtrosActivos()">
      <app-segmented appPageTabs ariaLabel="Vista" [options]="vistas" [value]="tab.value()" (valueChange)="cambiarVista($event)" />
      @if (tab.value() === 'metas') {
        <nv-meta-filtros appPageFilters [value]="list.query()" (changed)="list.patch($event)" />
      } @else {
        <app-month-picker
          appPageFilters
          class="md:w-52"
          inputId="filtro-mes"
          placeholder="Mes en curso"
          [maxDate]="hoy"
          [value]="fechaDelMes()"
          (valueChange)="mes.patch({ mes: aMes($event) })"
        />
      }
      <!-- Solo la vista activa pide sus datos. -->
      @if (tab.value() === 'metas') {
        <nv-metas-panel [list]="list" (nueva)="nueva()" />
      } @else {
        <nv-metricas-panel [mes]="mes.value().mes" />
      }
    </app-page>
  `,
})
export class SoporteMetasPage {
  private readonly router = inject(Router);

  protected readonly titulo = TITULO;
  protected readonly migas = [{ label: 'Soporte' }, { label: TITULO }];
  protected readonly vistas = VISTAS;
  protected readonly tab = injectUrlTab<Vista>(VISTAS.map((v) => v.value));
  protected readonly list = injectUrlList(metaFiltros());
  protected readonly mes = injectUrlState({ mes: urlMonth() });
  protected readonly fechaDelMes = computed(() => fromMonthString(this.mes.value().mes));
  protected readonly aMes = (fecha: Date | null) => (fecha ? toMonthString(fecha) : null);
  /** Un mes que no ha empezado no tiene métricas. */
  protected readonly hoy = new Date();

  protected readonly acciones = computed<readonly AppPageAction[]>(() => [
    { label: 'Nueva meta', icon: 'lucidePlus', primary: true, hidden: this.tab.value() !== 'metas', run: () => this.nueva() },
  ]);

  /** La pestaña de estado no cuenta como filtro. */
  protected readonly filtrosActivos = computed(() =>
    this.tab.value() === 'metas' ? this.list.activeFilters() - (this.list.query().estado ? 1 : 0) : this.mes.value().mes ? 1 : 0,
  );

  constructor() {
    // Resolver o reabrir un ticket mueve el avance y las métricas.
    injectInvalidateOn(['ticket-soporte:estado-cambiado', 'ticket-soporte:asignacion-cambiada'], [soporteMetasKeys.all, ticketsKeys.all]);
  }

  protected cambiarVista(vista: Vista): void {
    this.tab.set(vista);
  }

  protected nueva(): void {
    void this.router.navigate(['/soporte/metas/nueva']);
  }
}
