import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { lucideRoute } from '@ng-icons/lucide';
import { AppButton, AppCard, AppDataReady, AppDataState, AppPage } from '@nova/app';
import { injectInvalidateOn } from '@nova/core/realtime';
import { injectRutasAsignadas, rutasCobroKeys } from '../data-access/rutas-cobro.queries';
import { CobroAvance } from '../ui/cobro-avance';

/** Mis rutas: las abiertas que me tocan, pensadas para el teléfono. */
@Component({
  selector: 'nv-ruta-asignadas-page',
  imports: [AppPage, AppDataState, AppDataReady, AppCard, AppButton, CobroAvance],
  providers: [provideIcons({ lucideRoute })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page title="Mis rutas" backLink="/" [breadcrumbs]="[{ label: 'Mis rutas' }]">
      <app-data-state
        [query]="rutas"
        loadingShape="block"
        [loadingLines]="4"
        [empty]="rutas.data()?.rutas?.length === 0"
        emptyTitle="No tienes rutas por cobrar"
        emptyDescription="Cuando te asignen una, aparecerá aquí."
        emptyIcon="lucideRoute"
      >
        <ng-template appDataReady let-datos>
          <ul class="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            @for (r of datos.rutas; track r.id) {
              <li class="min-w-0">
                <app-card>
                  <div class="flex flex-col gap-3">
                    <div class="min-w-0">
                      <h2 class="font-heading text-base font-semibold break-words">{{ r.nombre }}</h2>
                      @if (r.observaciones) {
                        <p class="text-muted-foreground line-clamp-2 text-sm break-words">{{ r.observaciones }}</p>
                      }
                    </div>
                    <nv-cobro-avance [ruta]="r" />
                    <app-button size="lg" [block]="true" [ariaLabel]="'Abrir la ruta ' + r.nombre" (click)="abrir(r.id)">Abrir ruta</app-button>
                  </div>
                </app-card>
              </li>
            }
          </ul>
        </ng-template>
      </app-data-state>
    </app-page>
  `,
})
export class RutaAsignadasPage {
  private readonly router = inject(Router);
  protected readonly rutas = injectRutasAsignadas();

  constructor() {
    injectInvalidateOn(['ruta-cobro:cambiada', 'facturacion:cambiada'], [rutasCobroKeys.all]);
  }

  protected abrir(id: number): void {
    void this.router.navigate(['/rutas-cobro', 'asignadas', id]);
  }
}
