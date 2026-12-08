import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { Router } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { lucideMessageSquareText, lucidePlus } from '@ng-icons/lucide';
import {
  AppButton,
  AppDataReady,
  AppDataState,
  AppGrid,
  AppPage,
  type AppPageAction,
  AppPageFilters,
  injectUrlState,
  urlEnum,
  urlText,
} from '@nova/app';
import { Authorization, CRM_PERMISSION } from '@nova/core/auth';
import {
  CATEGORIAS_PLANTILLA,
  ESTADOS_PLANTILLA,
} from '../data-access/whatsapp.models';
import { injectPlantillasWhatsapp } from '../data-access/whatsapp.queries';
import { injectEliminacionPlantilla } from '../ui/plantilla-eliminar';
import {
  type FiltrosPlantilla,
  PlantillaFiltros,
} from '../ui/plantilla-filtros';
import { PlantillaTarjeta } from '../ui/plantilla-tarjeta';

const NUEVA = '/whatsapp/plantillas/nueva';

@Component({
  selector: 'nv-plantilla-wa-list-page',
  imports: [
    AppPage,
    AppPageFilters,
    AppDataState,
    AppDataReady,
    AppGrid,
    AppButton,
    PlantillaFiltros,
    PlantillaTarjeta,
  ],
  providers: [provideIcons({ lucideMessageSquareText, lucidePlus })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page
      title="Plantillas de WhatsApp"
      backLink="/"
      [breadcrumbs]="[{ label: 'Plantillas Meta' }]"
      [actions]="acciones"
      [activeFilters]="activos()"
    >
      <nv-plantilla-filtros
        appPageFilters
        [value]="filtros()"
        (changed)="filtrar($event)"
      />
      <app-data-state
        [query]="plantillas"
        loadingShape="block"
        [loadingLines]="6"
        emptyIcon="lucideMessageSquareText"
        [emptyTitle]="
          activos()
            ? 'Nada coincide con la búsqueda'
            : 'Todavía no hay plantillas'
        "
      >
        @if (activos()) {
          <app-button appEmptyActions variant="outline" (click)="url.reset()"
            >Limpiar filtros</app-button
          >
        } @else if (administra) {
          <app-button appEmptyActions leftIcon="lucidePlus" (click)="nueva()"
            >Nueva plantilla</app-button
          >
        }
        <ng-template appDataReady let-lista>
          <div class="flex flex-col gap-4">
            <app-grid [cols]="{ base: 1, md: 2, xl: 3 }">
              @for (p of lista; track p.id) {
                <nv-plantilla-tarjeta
                  [plantilla]="p"
                  [eliminable]="administra"
                  (eliminar)="eliminacion.eliminar(p)"
                />
              }
            </app-grid>
            @if (plantillas.hasNextPage()) {
              <app-button
                class="self-center"
                variant="outline"
                [loading]="plantillas.isFetchingNextPage()"
                (click)="plantillas.fetchNextPage()"
                >Cargar más</app-button
              >
            }
          </div>
        </ng-template>
      </app-data-state>
    </app-page>
  `,
})
export class PlantillaWaListPage {
  private readonly router = inject(Router);
  protected readonly eliminacion = injectEliminacionPlantilla();
  protected readonly administra = inject(Authorization).can(
    CRM_PERMISSION.WHATSAPP_PLANTILLAS_ADMINISTRAR,
  );

  protected readonly url = injectUrlState({
    name: urlText(),
    category: urlEnum(CATEGORIAS_PLANTILLA),
    status: urlEnum(ESTADOS_PLANTILLA),
    language: urlText(),
  });
  protected readonly filtros = computed<FiltrosPlantilla>(() => {
    const v = this.url.value();
    return {
      name: v.name || undefined,
      category: v.category ?? undefined,
      status: v.status ?? undefined,
      language: v.language || undefined,
    };
  });
  protected readonly activos = computed(
    () => Object.values(this.filtros()).filter(Boolean).length,
  );
  protected readonly plantillas = injectPlantillasWhatsapp(() =>
    this.filtros(),
  );

  protected readonly acciones: readonly AppPageAction[] = this.administra
    ? [
        {
          label: 'Nueva plantilla',
          icon: 'lucidePlus',
          primary: true,
          run: () => this.nueva(),
        },
      ]
    : [];

  protected filtrar(cambios: FiltrosPlantilla): void {
    this.url.patch({
      ...('name' in cambios && { name: cambios.name ?? '' }),
      ...('language' in cambios && { language: cambios.language ?? '' }),
      ...('category' in cambios && { category: cambios.category ?? null }),
      ...('status' in cambios && { status: cambios.status ?? null }),
    });
  }

  protected nueva(): void {
    void this.router.navigate([NUEVA]);
  }
}
