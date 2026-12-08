import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideTrash2 } from '@ng-icons/lucide';
import { AppBadge, AppCard, AppIconButton } from '@nova/app';
import {
  type Plantilla,
  categoriaPlantilla,
  estadoPlantilla,
  idiomaPlantilla,
} from '../data-access/whatsapp.models';
import { PlantillaBurbuja } from './plantilla-burbuja';

@Component({
  selector: 'nv-plantilla-tarjeta',
  imports: [AppCard, AppBadge, AppIconButton, PlantillaBurbuja],
  providers: [provideIcons({ lucideTrash2 })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
  template: `
    @let p = plantilla();
    @let estado = estadoDe(p.status);
    <app-card>
      <div class="flex min-w-0 flex-col gap-3">
        <div class="flex items-start justify-between gap-2">
          <div class="flex min-w-0 flex-col gap-1.5">
            <h2 class="wrap-anywhere font-medium">{{ p.name }}</h2>
            <div class="flex flex-wrap gap-1.5">
              <app-badge [tone]="estado.tone">{{ estado.label }}</app-badge>
              <app-badge>{{ categoria(p.category) }}</app-badge>
              <app-badge>{{ idioma(p.language) }}</app-badge>
            </div>
          </div>
          @if (eliminable()) {
            <app-icon-button
              icon="lucideTrash2"
              [label]="'Eliminar ' + p.name"
              (click)="eliminar.emit()"
            />
          }
        </div>
        <nv-plantilla-burbuja [componentes]="p.components" />
      </div>
    </app-card>
  `,
})
export class PlantillaTarjeta {
  readonly plantilla = input.required<Plantilla>();
  readonly eliminable = input(false);
  readonly eliminar = output<void>();

  protected readonly estadoDe = estadoPlantilla;
  protected readonly categoria = categoriaPlantilla;
  protected readonly idioma = idiomaPlantilla;
}
