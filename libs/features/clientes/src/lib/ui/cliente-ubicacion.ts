import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideExternalLink, lucideMapPin, lucideNavigation } from '@ng-icons/lucide';
import { AppBadge, AppButton, AppEmptyState, AppIconBadge, AppMap, AppSection, AppStack } from '@nova/app';
import type { ClienteFicha } from '../data-access/clientes.models';

const MAPS = 'https://www.google.com/maps';

/** Un dato corto de la ubicación, con su icono. */
interface Dato {
  label: string;
  value: string | null;
  mono?: boolean;
}

/**
 * Ubicación del cliente: dirección, zona y coordenadas arriba, el mapa debajo, y dos atajos
 * (abrir en Google Maps e iniciar la ruta). Sin coordenadas, el mapa no se pinta y se avisa.
 */
@Component({
  selector: 'nv-cliente-ubicacion',
  imports: [AppSection, AppStack, AppBadge, AppButton, AppEmptyState, AppIconBadge, AppMap],
  providers: [provideIcons({ lucideExternalLink, lucideMapPin, lucideNavigation })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-section title="Ubicación">
      <app-stack gap="md">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <app-badge [tone]="hayPunto() ? 'success' : 'neutral'" [dot]="true">
            {{ hayPunto() ? 'Coordenadas disponibles' : 'Sin coordenadas' }}
          </app-badge>
          @if (hayPunto()) {
            <div class="flex flex-wrap gap-2">
              <app-button size="sm" leftIcon="lucideExternalLink" (click)="abrir(verUrl())">Ver en Maps</app-button>
              <app-button size="sm" variant="outline" leftIcon="lucideNavigation" (click)="abrir(rutaUrl())">Iniciar ruta</app-button>
            </div>
          }
        </div>

        <dl class="grid grid-cols-1 gap-3 md:grid-cols-3">
          @for (d of datos(); track d.label) {
            <div class="bg-muted/40 flex min-w-0 items-start gap-3 rounded-lg border p-3">
              <app-icon-badge icon="lucideMapPin" size="sm" />
              <div class="flex min-w-0 flex-col gap-0.5">
                <dt class="text-muted-foreground text-xs font-medium tracking-wide uppercase">{{ d.label }}</dt>
                <dd class="text-sm break-words" [class.font-mono]="d.mono" [class.tabular-nums]="d.mono">{{ d.value || '—' }}</dd>
              </div>
            </div>
          }
        </dl>

        @if (hayPunto()) {
          <app-map [latitud]="punto()?.latitud" [longitud]="punto()?.longitud" [title]="'Ubicación de ' + cliente().nombre" />
        } @else {
          <app-empty-state
            title="Sin ubicación en el mapa"
            description="Se agrega al editar al cliente, pegando las coordenadas tal como se copian de Google Maps."
            icon="lucideMapPin"
            size="sm"
            [bordered]="true"
          />
        }
      </app-stack>
    </app-section>
  `,
})
export class ClienteUbicacion {
  readonly cliente = input.required<ClienteFicha>();

  /** Solo con latitud y longitud a la vez. */
  protected readonly punto = computed(() => {
    const u = this.cliente().ubicacion;
    return u && u.latitud !== null && u.longitud !== null ? { latitud: u.latitud, longitud: u.longitud } : null;
  });
  protected readonly hayPunto = computed(() => !!this.punto());

  protected readonly datos = computed<Dato[]>(() => {
    const c = this.cliente();
    const p = this.punto();
    const zona = [c.sector?.nombre, c.municipio?.nombre, c.departamento?.nombre].filter(Boolean).join(' · ');
    return [
      { label: 'Dirección', value: c.direccion },
      { label: 'Sector, municipio y departamento', value: zona || null },
      { label: 'Coordenadas', value: p ? `${p.latitud}, ${p.longitud}` : null, mono: true },
    ];
  });

  protected verUrl(): string {
    const p = this.punto();
    return `${MAPS}/search/?api=1&query=${p?.latitud},${p?.longitud}`;
  }
  protected rutaUrl(): string {
    const p = this.punto();
    return `${MAPS}/dir/?api=1&destination=${p?.latitud},${p?.longitud}`;
  }
  protected abrir(url: string): void {
    window.open(url, '_blank', 'noopener');
  }
}
