import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { lucideCheck, lucideCircleX, lucideEye } from '@ng-icons/lucide';
import { AppDataTable, AppPage, injectUrlList } from '@nova/app';
import { nombreCliente } from '@nova/core/operaciones';
import type { BajaPorAprobar, SolicitudBaja } from '../data-access/autorizaciones.models';
import { injectSolicitudes } from '../data-access/desinstalaciones.queries';
import { injectRespuestasBaja } from '../ui/autorizacion-acciones';
import { autorizacionColumns } from '../ui/autorizacion.columns';
import { DesinstalacionAprobar } from '../ui/desinstalacion-aprobar';

/** Las bajas que esperan respuesta. */
@Component({
  selector: 'nv-desinstalacion-autorizaciones-page',
  imports: [AppPage, AppDataTable, DesinstalacionAprobar],
  providers: [provideIcons({ lucideCheck, lucideCircleX, lucideEye })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page title="Autorizaciones de baja" backLink="/desinstalaciones" [breadcrumbs]="[{ label: 'Desinstalaciones', link: '/desinstalaciones' }, { label: 'Autorizaciones' }]">
      <app-data-table
        [data]="solicitudes.data()?.data ?? []"
        [columns]="columns"
        [query]="solicitudes"
        [getRowId]="rowId"
        tableId="desinstalaciones-autorizaciones"
        paginationMode="server"
        [totalRows]="solicitudes.data()?.meta?.total"
        [pagination]="list.pagination()"
        (paginationChange)="list.setPagination($event)"
        [searchable]="false"
        [sortable]="false"
        [clickableRows]="true"
        (rowClick)="abrir($event)"
        [exportable]="false"
        ariaLabel="Autorizaciones de baja"
        emptyTitle="No hay bajas por autorizar"
      />
      <nv-desinstalacion-aprobar [(baja)]="porAprobar" />
    </app-page>
  `,
})
export class DesinstalacionAutorizacionesPage {
  private readonly router = inject(Router);
  private readonly respuestas = injectRespuestasBaja();

  protected readonly list = injectUrlList({});
  private readonly consulta = computed(() => {
    const { page, limit } = this.list.query();
    return { page, limit };
  });
  protected readonly solicitudes = injectSolicitudes(() => this.consulta());
  protected readonly porAprobar = signal<BajaPorAprobar | null>(null);

  protected readonly columns = autorizacionColumns({
    aprobar: (s) => this.porAprobar.set({ autorizacionId: s.autorizacion.id, cliente: nombreCliente(s.desinstalacion.cliente), requiereRetiroEquipo: null }),
    rechazar: (s) => void this.respuestas.rechazar(s.autorizacion.id, nombreCliente(s.desinstalacion.cliente)),
    abrir: (s) => this.abrir(s),
  });
  protected readonly rowId = (s: SolicitudBaja) => String(s.autorizacion.id);

  protected abrir(s: SolicitudBaja): void {
    void this.router.navigate(['/desinstalaciones', s.desinstalacion.id], { queryParams: { tab: 'autorizacion' } });
  }
}
