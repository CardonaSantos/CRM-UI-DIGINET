import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucidePencil, lucidePlus, lucidePower, lucidePowerOff } from '@ng-icons/lucide';
import { AppButton, AppConfirm, AppDataTable, type AppMenuItem, AppPage, type AppPageAction, AppPageFilters, AppToast, injectUrlList, urlBoolean, urlId } from '@nova/app';
import type { Homologacion, HomologacionesQuery } from '../data-access/homologaciones.models';
import { injectActivarHomologacion, injectHomologacionesList } from '../data-access/homologaciones.queries';
import { avisoEstado } from '../ui/homologacion-datos';
import { HomologacionDialog } from '../ui/homologacion-dialog';
import { HomologacionFiltros } from '../ui/homologacion-filtros';
import { homologacionColumns } from '../ui/homologacion.columns';

/** Qué profile de cada router corresponde a cada plan. */
@Component({
  selector: 'nv-homologacion-list-page',
  imports: [AppPage, AppPageFilters, AppDataTable, AppButton, HomologacionFiltros, HomologacionDialog],
  providers: [provideIcons({ lucidePencil, lucidePlus, lucidePower, lucidePowerOff })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page title="Perfiles homologados" backLink="/" [breadcrumbs]="[{ label: 'PPPoE' }, { label: 'Perfiles' }]" [activeFilters]="list.activeFilters()" [actions]="acciones">
      <nv-homologacion-filtros appPageFilters [value]="list.query()" (changed)="list.patch($event)" />
      <app-data-table
        [data]="homologaciones.data()?.data ?? []"
        [columns]="columns"
        [query]="homologaciones"
        [getRowId]="rowId"
        tableId="pppoe-homologaciones"
        paginationMode="server"
        [totalRows]="homologaciones.data()?.meta?.total"
        [pagination]="list.pagination()"
        (paginationChange)="list.setPagination($event)"
        [searchable]="true"
        searchMode="server"
        searchPlaceholder="Buscar profile, router o plan…"
        [search]="list.search()"
        (searchChange)="list.setSearch($event)"
        [sortable]="false"
        [clickableRows]="true"
        (rowClick)="abrir($event)"
        [exportable]="false"
        ariaLabel="Perfiles homologados"
        [emptyTitle]="filtrando() ? 'Nada coincide con la búsqueda' : 'Todavía no hay perfiles homologados'"
      >
        @if (filtrando()) {
          <app-button appEmptyActions variant="outline" (click)="list.reset()">Limpiar filtros</app-button>
        } @else {
          <app-button appEmptyActions leftIcon="lucidePlus" (click)="abrir(null)">Homologar un perfil</app-button>
        }
      </app-data-table>
    </app-page>
    <nv-homologacion-dialog [homologacion]="editando()" [(open)]="dialogo" />
  `,
})
export class HomologacionListPage {
  private readonly confirm = inject(AppConfirm);
  private readonly toast = inject(AppToast);
  private readonly activar = injectActivarHomologacion();

  protected readonly list = injectUrlList({ mikrotikRouterId: urlId(), servicioInternetId: urlId(), activo: urlBoolean() });
  private readonly consulta = computed((): HomologacionesQuery => {
    const { page, limit, search, mikrotikRouterId, servicioInternetId, activo } = this.list.query();
    return { page, limit, search: search || undefined, mikrotikRouterId, servicioInternetId, activo };
  });
  protected readonly homologaciones = injectHomologacionesList(() => this.consulta());
  protected readonly filtrando = computed(() => this.list.activeFilters() > 0 || !!this.list.search());

  protected readonly dialogo = signal(false);
  protected readonly editando = signal<Homologacion | null>(null);

  protected readonly acciones: readonly AppPageAction[] = [{ label: 'Homologar', icon: 'lucidePlus', primary: true, run: () => this.abrir(null) }];
  protected readonly rowId = (h: Homologacion) => String(h.id);
  protected readonly columns = homologacionColumns((h): readonly AppMenuItem[] => [
    { label: 'Cambiar el profile', icon: 'lucidePencil', run: () => this.abrir(h) },
    h.activo
      ? { label: 'Desactivar', icon: 'lucidePowerOff', tone: 'danger', run: () => void this.cambiarEstado(h) }
      : { label: 'Activar', icon: 'lucidePower', run: () => void this.cambiarEstado(h) },
  ]);

  /** `null` abre el alta. */
  protected abrir(h: Homologacion | null): void {
    this.editando.set(h);
    this.dialogo.set(true);
  }

  private async cambiarEstado(h: Homologacion): Promise<void> {
    const verbo = h.activo ? 'Desactivar' : 'Activar';
    const ok = await this.confirm.ask({
      title: `¿${verbo} el profile ${h.codigoPerfil}?`,
      description: avisoEstado(h),
      confirmLabel: verbo,
      tone: h.activo ? 'danger' : undefined,
    });
    if (!ok) return;
    try {
      await this.activar.mutateAsync({ id: h.id, activo: !h.activo });
    } catch {
      return; // El toast del servidor ya salió.
    }
    this.toast.success(h.activo ? 'Homologación desactivada' : 'Homologación activada');
  }
}
