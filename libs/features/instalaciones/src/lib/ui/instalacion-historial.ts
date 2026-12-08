import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { AppDataTable, appColumns, dateColumn, statusColumn } from '@nova/app';
import { ESTADO_OPERACION } from '@nova/core/operaciones';
import type { RegistroPppoe } from '../data-access/auditoria.models';
import { injectHistorialPppoe } from '../data-access/instalaciones.queries';
import { estadoDeRegistro, quienDe, queDe } from './historial-datos';

function columnas() {
  const col = appColumns<RegistroPppoe>();
  return [
    dateColumn<RegistroPppoe>('fecha', 'Cuándo', (r) => r.fecha, { priority: 2, withTime: true }),
    col.accessor(queDe, { id: 'que', header: 'Qué pasó', meta: { priority: 1 } }),
    statusColumn<RegistroPppoe>('estado', 'Resultado', estadoDeRegistro, ESTADO_OPERACION, { priority: 1 }),
    col.accessor(quienDe, { id: 'quien', header: 'Quién', meta: { priority: 3 } }),
  ];
}

/** Lo que se hizo con la cuenta PPPoE de esta instalación, de lo más nuevo a lo más viejo. */
@Component({
  selector: 'nv-instalacion-historial',
  imports: [AppDataTable],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-data-table
      [data]="historial.data()?.data ?? []"
      [columns]="columns"
      [query]="historial"
      [getRowId]="rowId"
      tableId="instalacion-historial"
      paginationMode="server"
      [totalRows]="historial.data()?.meta?.total"
      [pagination]="pagina()"
      (paginationChange)="pagina.set($event)"
      [sortable]="false"
      [exportable]="false"
      ariaLabel="Historial PPPoE"
      emptyTitle="Sin movimientos en la red"
    />
  `,
})
export class InstalacionHistorial {
  readonly instalacionId = input.required<number>();

  protected readonly pagina = signal({ pageIndex: 0, pageSize: 10 });
  protected readonly historial = injectHistorialPppoe(
    () => this.instalacionId(),
    () => ({ page: this.pagina().pageIndex + 1, limit: this.pagina().pageSize }),
  );
  protected readonly columns = columnas();
  protected readonly rowId = (r: RegistroPppoe) => (r.tipoRegistro === 'OPERACION' ? `o${r.operacion.id}` : `a${r.auditoria.id}`);
}
