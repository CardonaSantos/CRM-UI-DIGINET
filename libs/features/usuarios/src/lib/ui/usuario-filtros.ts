import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { AppComboboxMulti } from '@nova/app';
import type { RolUsuario } from '@nova/core/auth';
import { ESTADO_OPCIONES, type EstadoUsuario, ROL_OPCIONES } from '../data-access/usuarios.models';

export interface UsuarioFiltro {
  roles?: RolUsuario[];
  estados?: EstadoUsuario[];
}

/** Rol y estado. Sin estado elegido, el servidor trae activos e inactivos (no los eliminados). */
@Component({
  selector: 'nv-usuario-filtros',
  imports: [AppComboboxMulti],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-3 md:flex-row' },
  template: `
    <app-combobox-multi
      class="md:w-64"
      inputId="filtro-roles"
      placeholder="Rol"
      [options]="roles"
      [value]="rolesValue()"
      (valueChange)="changed.emit({ roles: $event })"
    />
    <app-combobox-multi
      class="md:w-64"
      inputId="filtro-estados"
      placeholder="Estado (activos e inactivos)"
      [options]="estados"
      [value]="estadosValue()"
      (valueChange)="changed.emit({ estados: $event })"
    />
  `,
})
export class UsuarioFiltros {
  readonly rolesValue = input.required<RolUsuario[]>();
  readonly estadosValue = input.required<EstadoUsuario[]>();
  readonly changed = output<UsuarioFiltro>();

  protected readonly roles = ROL_OPCIONES;
  protected readonly estados = ESTADO_OPCIONES;
}
