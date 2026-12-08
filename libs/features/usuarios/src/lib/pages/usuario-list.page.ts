import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { lucideKeyRound, lucidePencil, lucideTrash2, lucideUndo2, lucideUserCheck, lucideUserX } from '@ng-icons/lucide';
import {
  AppAvatar,
  AppButton,
  AppCellDef,
  AppCrudPage,
  AppPageFilters,
  injectUrlList,
  urlEnums,
} from '@nova/app';
import { Authorization, CRM_PERMISSION } from '@nova/core/auth';
import {
  ESTADOS_USUARIO,
  ROLES_USUARIO,
  USUARIO_ORDEN,
  type Usuario,
  type UsuariosQuery,
} from '../data-access/usuarios.models';
import { injectUsuariosList } from '../data-access/usuarios.queries';
import { injectUsuarioAcciones } from '../ui/usuario-acciones';
import { UsuarioDialogos } from '../ui/usuario-dialogos';
import { UsuarioFiltros } from '../ui/usuario-filtros';
import { usuarioColumns } from '../ui/usuario.columns';

const BASE = '/usuarios';

@Component({
  selector: 'nv-usuario-list-page',
  imports: [AppCrudPage, AppCellDef, AppPageFilters, AppButton, AppAvatar, UsuarioFiltros, UsuarioDialogos],
  providers: [provideIcons({ lucideKeyRound, lucidePencil, lucideTrash2, lucideUndo2, lucideUserCheck, lucideUserX })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-crud-page
      title="Usuarios"
      backLink="/"
      [breadcrumbs]="[{ label: 'Usuarios' }]"
      createLabel="Nuevo usuario"
      [canCreate]="puedeCrear"
      [activeFilters]="list.activeFilters()"
      [data]="usuarios.data()?.data ?? []"
      [columns]="columns"
      [query]="usuarios"
      [getRowId]="rowId"
      tableId="usuarios"
      [serverSide]="true"
      [totalRows]="usuarios.data()?.meta?.total"
      [pagination]="list.pagination()"
      (paginationChange)="list.setPagination($event)"
      [search]="list.search()"
      (searchChange)="list.setSearch($event)"
      searchPlaceholder="Buscar por nombre, correo o teléfono…"
      [sorting]="orden()"
      (sortingChange)="list.setSorting($event)"
      [exportable]="false"
      [clickableRows]="true"
      (rowClick)="abrir($event)"
      (create)="nuevo()"
      [emptyTitle]="filtrando() ? 'Nada coincide con la búsqueda' : 'Todavía no hay usuarios'"
    >
      <nv-usuario-filtros
        appPageFilters
        [rolesValue]="list.query().roles"
        [estadosValue]="list.query().estados"
        (changed)="list.patch($event)"
      />
      <ng-template appCell="nombre" let-row>
        <span class="flex min-w-0 items-center gap-3">
          <app-avatar size="sm" [name]="row.nombre" [src]="row.avatarUrl" />
          <span class="flex min-w-0 flex-col">
            <span class="truncate font-medium">{{ row.nombre }}</span>
            <span class="text-muted-foreground truncate text-xs font-normal">{{ row.correo }}</span>
          </span>
        </span>
      </ng-template>
      <ng-template appCell="telefono" let-row>{{ row.telefono || '—' }}</ng-template>
      @if (filtrando()) {
        <app-button appEmptyActions variant="outline" (click)="list.reset()">Limpiar filtros</app-button>
      } @else if (puedeCrear) {
        <app-button appEmptyActions leftIcon="lucidePlus" (click)="nuevo()">Nuevo usuario</app-button>
      }
      <nv-usuario-dialogos [acciones]="acciones" />
    </app-crud-page>
  `,
})
export class UsuarioListPage {
  private readonly router = inject(Router);
  protected readonly puedeCrear = inject(Authorization).can(CRM_PERMISSION.USUARIOS_CREAR);
  protected readonly acciones = injectUsuarioAcciones();

  protected readonly list = injectUrlList({
    roles: urlEnums(ROLES_USUARIO),
    estados: urlEnums(ESTADOS_USUARIO),
  });

  /** Sin orden en la URL, por nombre. Un `sortBy` que el servidor no admite se ignora. */
  private readonly consulta = computed<UsuariosQuery>(() => {
    const q = this.list.query();
    const sortBy = USUARIO_ORDEN.find((o) => o === q.sortBy);
    return { ...q, sortBy: sortBy ?? 'nombre', sortDir: sortBy ? (q.sortDir ?? 'asc') : 'asc' };
  });
  protected readonly usuarios = injectUsuariosList(() => this.consulta());
  protected readonly orden = computed(() => [
    { id: this.consulta().sortBy as string, desc: this.consulta().sortDir === 'desc' },
  ]);
  protected readonly filtrando = computed(() => this.list.activeFilters() > 0 || !!this.list.search());

  protected readonly rowId = (u: Usuario) => String(u.id);
  protected readonly columns = usuarioColumns((usuario) => this.acciones.menu(usuario, () => this.abrir(usuario)));

  protected nuevo(): void {
    void this.router.navigate([BASE, 'nuevo']);
  }

  protected abrir(usuario: Usuario): void {
    void this.router.navigate([BASE, usuario.id, 'editar']);
  }
}
