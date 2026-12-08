import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { lucideChevronLeft, lucideChevronRight, lucideHardHat } from '@ng-icons/lucide';
import { AppBadge, AppButton, AppCard, AppDataReady, AppDataState, AppPage, AppSegmented, type AppSegmentOption, AppStack, formatDateTime, formatMoney, injectUrlList, urlEnum } from '@nova/app';
import { ESTADOS_INSTALACION, ESTADO_INSTALACION, type EstadoInstalacion, TIPO_INSTALACION } from '../data-access/instalaciones.models';
import { injectMisAsignadas } from '../data-access/instalaciones.queries';
import type { InstalacionAsignada } from '../data-access/tecnico.models';
import type { VistaInstalaciones } from '../ui/instalacion-datos';

const VISTAS: AppSegmentOption<VistaInstalaciones>[] = [{ value: 'todas', label: 'Todas' }, ...ESTADOS_INSTALACION.map((e) => ({ value: e, label: ESTADO_INSTALACION[e].label ?? e }))];

/** Mis instalaciones: donde participo, pensadas para el teléfono. */
@Component({
  selector: 'nv-instalacion-asignadas-page',
  imports: [AppPage, AppStack, AppSegmented, AppDataState, AppDataReady, AppCard, AppBadge, AppButton],
  providers: [provideIcons({ lucideHardHat, lucideChevronLeft, lucideChevronRight })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page title="Mis instalaciones" backLink="/" [breadcrumbs]="[{ label: 'Mis instalaciones' }]">
      <app-stack gap="md">
        <app-segmented ariaLabel="Estado de las instalaciones" [options]="vistas" [value]="vista()" (valueChange)="cambiarVista($event)" />
        <app-data-state
          [query]="asignadas"
          loadingShape="block"
          [loadingLines]="4"
          [empty]="asignadas.data()?.data?.length === 0"
          [emptyTitle]="vista() === 'todas' ? 'No tienes instalaciones asignadas' : 'No tienes instalaciones en este estado'"
          emptyIcon="lucideHardHat"
        >
          <ng-template appDataReady let-pagina>
            <app-stack gap="md">
              <ul class="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                @for (i of pagina.data; track i.id) {
                  <li class="min-w-0">
                    <app-card>
                      <div class="flex flex-col gap-3">
                        <div class="flex flex-wrap items-center justify-between gap-2">
                          <app-badge [tone]="estado(i.estado).tone" [dot]="true">{{ estado(i.estado).label }}</app-badge>
                          <span class="text-sm font-medium tabular-nums">{{ cuando(i) }}</span>
                        </div>
                        <div class="min-w-0">
                          <h2 class="font-heading text-base font-semibold wrap-break-word">{{ i.cliente.nombreCompleto }}</h2>
                          <p class="text-muted-foreground line-clamp-2 text-sm wrap-break-word">{{ i.ubicacion.direccion ?? i.cliente.direccion ?? 'Sin dirección' }}</p>
                          <p class="text-muted-foreground text-sm">{{ detalle(i) }}</p>
                        </div>
                        <app-button size="lg" [block]="true" [ariaLabel]="'Abrir la instalación de ' + i.cliente.nombreCompleto" (click)="abrir(i.id)">Abrir</app-button>
                      </div>
                    </app-card>
                  </li>
                }
              </ul>
              @if (pagina.meta.totalPages > 1) {
                <div class="flex items-center justify-between gap-3">
                  <app-button variant="outline" leftIcon="lucideChevronLeft" [disabled]="pagina.meta.page <= 1" (click)="irA(pagina.meta.page - 1)">Anterior</app-button>
                  <span class="text-muted-foreground text-sm tabular-nums">{{ pagina.meta.page }} / {{ pagina.meta.totalPages }}</span>
                  <app-button variant="outline" rightIcon="lucideChevronRight" [disabled]="pagina.meta.page >= pagina.meta.totalPages" (click)="irA(pagina.meta.page + 1)">Siguiente</app-button>
                </div>
              }
            </app-stack>
          </ng-template>
        </app-data-state>
      </app-stack>
    </app-page>
  `,
})
export class InstalacionAsignadasPage {
  private readonly router = inject(Router);

  protected readonly vistas = VISTAS;
  protected readonly list = injectUrlList({ vista: urlEnum(ESTADOS_INSTALACION) }, { pageSize: 20 });
  protected readonly vista = computed((): VistaInstalaciones => this.list.query().vista ?? 'todas');
  protected readonly asignadas = injectMisAsignadas(() => {
    const { page, limit, vista } = this.list.query();
    return { page, limit, estado: vista };
  });

  protected estado(estado: EstadoInstalacion) {
    return ESTADO_INSTALACION[estado];
  }

  protected cuando({ agenda }: InstalacionAsignada): string {
    return agenda.programadaPara ? formatDateTime(agenda.programadaPara) : 'Sin fecha';
  }

  protected detalle(i: InstalacionAsignada): string {
    const cobrar = i.cobro.pendienteCobrar > 0 && i.estado !== 'CANCELADA' ? `Cobrar ${formatMoney(i.cobro.pendienteCobrar)}` : null;
    return [TIPO_INSTALACION[i.tipo], i.miAsignacion.esResponsable ? 'Responsable' : 'Apoyo', cobrar].filter(Boolean).join(' · ');
  }

  protected cambiarVista(vista: VistaInstalaciones): void {
    this.list.patch({ vista: vista === 'todas' ? null : vista });
  }

  protected irA(page: number): void {
    this.list.setPagination({ pageIndex: page - 1, pageSize: this.list.query().limit });
  }

  protected abrir(id: number): void {
    void this.router.navigate(['/instalaciones', 'tecnico', id]);
  }
}
