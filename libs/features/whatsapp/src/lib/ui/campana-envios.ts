import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
} from '@angular/core';
import { Router } from '@angular/router';
import {
  AppAlert,
  AppDataTable,
  AppSection,
  AppSegmented,
  injectUrlList,
  urlEnum,
} from '@nova/app';
import type { Campania, Envio } from '../data-access/campanas.models';
import { injectEnvios } from '../data-access/campanas.queries';
import {
  ENVIOS_EN_URL,
  type VistaEnvios,
  vistasEnvios,
} from './campana-estado';
import { envioColumns } from './campana.columns';

/** Qué pasó con cada destino, filtrable por resultado. */
@Component({
  selector: 'nv-campana-envios',
  imports: [AppSection, AppSegmented, AppAlert, AppDataTable],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
  template: `
    <app-section title="Destinos">
      <app-segmented
        ariaLabel="Resultado del envío"
        [options]="vistas()"
        [value]="vista()"
        (valueChange)="cambiar($event)"
      />
      @if (vista() === 'SIN_CONFIRMAR' && campania().totales.sinConfirmar) {
        <app-alert tone="info"
          >No se sabe si llegaron. No se reintentan solos, para no escribir dos
          veces al mismo cliente.</app-alert
        >
      }
      <app-data-table
        [data]="envios.data()?.data ?? []"
        [columns]="columns"
        [query]="envios"
        [getRowId]="rowId"
        tableId="campana-envios"
        paginationMode="server"
        [totalRows]="envios.data()?.meta?.total"
        [pagination]="list.pagination()"
        (paginationChange)="list.setPagination($event)"
        [sortable]="false"
        [clickableRows]="true"
        (rowClick)="verCliente($event)"
        [exportable]="false"
        ariaLabel="Destinos de la campaña"
        [emptyTitle]="
          vista() === 'todos'
            ? 'La campaña no tiene destinos'
            : 'No hay destinos con este resultado'
        "
      />
    </app-section>
  `,
})
export class CampanaEnvios {
  private readonly router = inject(Router);

  readonly campania = input.required<Campania>();

  protected readonly list = injectUrlList({ envios: urlEnum(ENVIOS_EN_URL) });
  protected readonly vista = computed(
    (): VistaEnvios => this.list.query().envios ?? 'todos',
  );
  protected readonly vistas = computed(() => vistasEnvios(this.campania()));
  protected readonly envios = injectEnvios(
    () => this.campania().id,
    () => {
      const { page, limit, envios } = this.list.query();
      return { page, limit, estado: envios ?? undefined };
    },
    () => {
      const { estado, totales } = this.campania();
      return `${estado}:${totales.pendientes}`;
    },
  );

  protected readonly columns = envioColumns();
  protected readonly rowId = (e: Envio) => String(e.id);

  protected cambiar(vista: VistaEnvios): void {
    this.list.patch({ envios: vista === 'todos' ? null : vista });
  }

  protected verCliente(envio: Envio): void {
    void this.router.navigate(['/clientes', envio.clienteId]);
  }
}
