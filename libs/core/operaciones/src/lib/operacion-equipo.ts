import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideUsers } from '@ng-icons/lucide';
import { type AppListItem, AppEmptyState, AppItemList, AppSection } from '@nova/app';
import { ROL_TECNICO, type TecnicoAsignado, nombreTecnico } from './operacion.models';

/** Quiénes van al trabajo. */
@Component({
  selector: 'app-operacion-equipo',
  imports: [AppSection, AppItemList, AppEmptyState],
  providers: [provideIcons({ lucideUsers })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (items().length) {
      <app-section title="Técnicos asignados">
        <app-item-list ariaLabel="Técnicos asignados" [items]="items()" [fixedHeight]="false" />
      </app-section>
    } @else {
      <app-empty-state title="Sin técnicos asignados" icon="lucideUsers" [bordered]="true" />
    }
  `,
})
export class OperacionEquipo {
  readonly tecnicos = input.required<readonly TecnicoAsignado[]>();

  protected readonly items = computed<AppListItem[]>(() =>
    this.tecnicos().map((t) => ({
      id: t.id,
      title: nombreTecnico(t),
      subtitle: [ROL_TECNICO[t.rol], t.tecnico?.telefono, t.observaciones].filter(Boolean).join(' · '),
      value: t.tiempoMinutos === null ? undefined : `${t.tiempoMinutos} min`,
      badge: t.esResponsable ? { label: 'Responsable', tone: 'info' } : undefined,
    })),
  );
}
