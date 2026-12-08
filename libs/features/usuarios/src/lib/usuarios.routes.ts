import type { Route } from '@angular/router';
import { unsavedChangesGuard } from '@nova/app';
import { CRM_PERMISSION, permissionGuard } from '@nova/core/auth';
import { PerfilPage } from './pages/perfil.page';
import { UsuarioCreatePage } from './pages/usuario-create.page';
import { UsuarioEditPage } from './pages/usuario-edit.page';
import { UsuarioListPage } from './pages/usuario-list.page';

/** `/usuarios`: administración de cuentas. La lista y la ficha son de administración; crear, solo del super administrador. */
export const USUARIOS_ROUTES: Route[] = [
  { path: '', component: UsuarioListPage },
  {
    path: 'nuevo',
    component: UsuarioCreatePage,
    canMatch: [permissionGuard],
    data: { permission: CRM_PERMISSION.USUARIOS_CREAR },
    canDeactivate: [unsavedChangesGuard],
  },
  { path: ':id/editar', component: UsuarioEditPage, canDeactivate: [unsavedChangesGuard] },
];

/** `/perfil`: la cuenta de quien tiene la sesión. Pestañas en `?tab=`. */
export const PERFIL_ROUTES: Route[] = [{ path: '', component: PerfilPage, canDeactivate: [unsavedChangesGuard] }];
