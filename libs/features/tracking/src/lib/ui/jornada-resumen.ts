import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import {
  AppCard,
  AppDataTable,
  AppKeyValue,
  AppSection,
  AppStack,
  AppStatGroup,
} from '@nova/app';
import type {
  JornadaDetalle,
  SesionTracking,
} from '../data-access/tracking.models';
import { cifrasJornada, datosJornada } from './jornada-datos';
import { sesionColumns } from './tracking.columns';

/** Cuánto duró la jornada, cuánto se siguió al técnico y cada sesión. */
@Component({
  selector: 'nv-jornada-resumen',
  imports: [
    AppStack,
    AppCard,
    AppStatGroup,
    AppSection,
    AppKeyValue,
    AppDataTable,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
  template: `
    <app-stack gap="md">
      <app-card title="Seguimiento">
        <app-stat-group [items]="cifras()" />
      </app-card>
      <app-section title="Asistencia">
        <app-key-value [items]="datos()" [columns]="3" />
      </app-section>
      <app-section title="Sesiones">
        <app-data-table
          [data]="jornada().sesiones"
          [columns]="columns"
          [getRowId]="rowId"
          tableId="tracking-sesiones"
          [sortable]="false"
          [exportable]="false"
          ariaLabel="Sesiones de seguimiento"
          emptyTitle="El técnico no activó el seguimiento"
        />
      </app-section>
    </app-stack>
  `,
})
export class JornadaResumen {
  readonly jornada = input.required<JornadaDetalle>();

  protected readonly cifras = computed(() => cifrasJornada(this.jornada()));
  protected readonly datos = computed(() => datosJornada(this.jornada()));
  protected readonly columns = sesionColumns();
  protected readonly rowId = (s: SesionTracking) => String(s.id);
}
