import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  signal,
} from '@angular/core';
import {
  AppAlert,
  AppCombobox,
  AppDataTable,
  AppRouteMap,
  AppSection,
  injectUrlList,
  urlId,
} from '@nova/app';
import type {
  PuntoRecorrido,
  SesionTracking,
} from '../data-access/tracking.models';
import { injectPuntos } from '../data-access/tracking.queries';
import { ordenarPuntos } from './jornada-datos';
import { puntoColumns } from './tracking.columns';

/** Cada punto que reportó la app, por sesión. Pide sus datos al abrir la pestaña. */
@Component({
  selector: 'nv-jornada-puntos',
  imports: [AppSection, AppCombobox, AppDataTable, AppRouteMap, AppAlert],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
  template: `
    <app-section title="Puntos reportados">
      <p class="text-muted-foreground text-sm">
        Pulsa un punto de la lista para verlo en el mapa.
      </p>
      <app-combobox
        class="max-w-sm"
        inputId="puntos-sesion"
        placeholder="Todas las sesiones"
        [options]="opciones()"
        [value]="list.query().sesion ?? null"
        (valueChange)="cambiarSesion($event)"
      />
      @if (recorrido().length > 0) {
        <app-route-map
          [points]="recorrido()"
          [selected]="elegido()"
          ariaLabel="Recorrido del técnico en el mapa"
        />
        @if (recortado()) {
          <app-alert tone="info">
            El mapa muestra los primeros {{ recorrido().length }} puntos de
            {{ total() }}. Elige una sesión para ver el resto.
          </app-alert>
        }
      }
      <app-data-table
        [data]="puntos.data()?.data ?? []"
        [columns]="columns"
        [query]="puntos"
        [getRowId]="rowId"
        tableId="tracking-puntos"
        paginationMode="server"
        [totalRows]="puntos.data()?.meta?.total"
        [pagination]="list.pagination()"
        (paginationChange)="list.setPagination($event)"
        [sortable]="false"
        [clickableRows]="true"
        (rowClick)="elegido.set($event)"
        [exportable]="false"
        ariaLabel="Puntos de la jornada"
        emptyTitle="La app no reportó puntos"
      />
    </app-section>
  `,
})
export class JornadaPuntos {
  readonly asistenciaId = input.required<number>();
  readonly sesiones = input.required<readonly SesionTracking[]>();

  protected readonly list = injectUrlList(
    { sesion: urlId() },
    { pageSize: 10 },
  );
  protected readonly opciones = computed(() =>
    this.sesiones().map((s) => ({
      value: s.id,
      label: `Sesión ${s.id} · ${s.puntosRegistrados} puntos`,
    })),
  );
  protected readonly puntos = injectPuntos(
    () => this.asistenciaId(),
    () => {
      const { page, limit, sesion } = this.list.query();
      return { page, limit, sesionTrackingId: sesion ?? undefined };
    },
  );

  /** Una segunda petición, de hasta 1000 puntos, solo para dibujar el recorrido. */
  private readonly delMapa = injectPuntos(
    () => this.asistenciaId(),
    () => ({
      limit: 1000,
      sesionTrackingId: this.list.query().sesion ?? undefined,
    }),
  );
  protected readonly recorrido = computed(() =>
    ordenarPuntos(this.delMapa.data()?.data ?? []),
  );
  protected readonly total = computed(
    () => this.delMapa.data()?.meta?.total ?? 0,
  );
  protected readonly recortado = computed(
    () => this.total() > this.recorrido().length,
  );
  protected readonly elegido = signal<PuntoRecorrido | null>(null);

  protected readonly columns = puntoColumns();
  protected readonly rowId = (p: PuntoRecorrido) => String(p.id);

  protected cambiarSesion(sesion: number | null | undefined): void {
    this.elegido.set(null);
    this.list.patch({ sesion: sesion ?? null });
  }
}
