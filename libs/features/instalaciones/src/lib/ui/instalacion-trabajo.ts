import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideExternalLink, lucideNavigation } from '@ng-icons/lucide';
import { AppButton, AppKeyValue, AppMap, AppSection, AppStack } from '@nova/app';
import type { InstalacionDetalle } from '../data-access/instalaciones.models';
import { InstalacionCuenta } from './instalacion-cuenta';
import { datosServicio, datosTrabajo } from './instalacion-datos';

const MAPS = 'https://www.google.com/maps';

/** Qué hay que hacer y dónde. */
@Component({
  selector: 'nv-instalacion-trabajo',
  imports: [AppStack, AppSection, AppKeyValue, AppMap, AppButton, InstalacionCuenta],
  providers: [provideIcons({ lucideExternalLink, lucideNavigation })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-stack gap="md">
      <app-section title="Servicio">
        <app-key-value [items]="servicio()" />
      </app-section>
      @if (instalacion().cuentaPppoe) {
        <nv-instalacion-cuenta [instalacion]="instalacion()" />
      }
      @if (trabajo().length) {
        <app-section title="Trabajo">
          <app-key-value [items]="trabajo()" />
        </app-section>
      }
      <app-section title="Dónde">
        <app-stack gap="md">
          <app-key-value [items]="lugar()" />
          @if (punto(); as p) {
            <div class="flex flex-wrap gap-2">
              <app-button size="sm" leftIcon="lucideExternalLink" (click)="abrir('/search/?api=1&query=' + p)">Ver en Maps</app-button>
              <app-button size="sm" variant="outline" leftIcon="lucideNavigation" (click)="abrir('/dir/?api=1&destination=' + p)">Iniciar ruta</app-button>
            </div>
            <app-map [latitud]="instalacion().ubicacion.latitud" [longitud]="instalacion().ubicacion.longitud" title="Lugar de la instalación" />
          }
        </app-stack>
      </app-section>
    </app-stack>
  `,
})
export class InstalacionTrabajo {
  readonly instalacion = input.required<InstalacionDetalle>();

  protected readonly servicio = computed(() => datosServicio(this.instalacion()));
  protected readonly trabajo = computed(() => datosTrabajo(this.instalacion()));
  protected readonly lugar = computed(() => {
    const { ubicacion, cliente } = this.instalacion();
    return [
      { label: 'Dirección de instalación', value: ubicacion.direccion ?? cliente.direccion, wide: true },
      { label: 'Referencia', value: ubicacion.referencia, wide: true },
    ];
  });
  protected readonly punto = computed(() => {
    const { latitud, longitud } = this.instalacion().ubicacion;
    return latitud === null || longitud === null ? null : `${latitud},${longitud}`;
  });

  protected abrir(ruta: string): void {
    window.open(MAPS + ruta, '_blank', 'noopener');
  }
}
