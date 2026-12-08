import type { Route } from '@angular/router';
import { unsavedChangesGuard } from '@nova/app';
import { CRM_PERMISSION as P, permissionGuard } from '@nova/core/auth';
import { ClienteCreatePage } from './pages/cliente-create.page';
import { ClienteFichaPage } from './pages/cliente-ficha.page';
import { ClienteEditPage } from './pages/cliente-edit.page';
import { ClienteListPage } from './pages/cliente-list.page';

export const CLIENTES_ROUTES: Route[] = [
  { path: '', component: ClienteListPage },
  {
    path: 'nuevo',
    canMatch: [permissionGuard],
    data: { permission: P.CLIENTES_CREAR },
    component: ClienteCreatePage,
    canDeactivate: [unsavedChangesGuard],
  },
  {
    path: ':id/editar',
    canMatch: [permissionGuard],
    data: { permission: P.CLIENTES_EDITAR },
    component: ClienteEditPage,
    canDeactivate: [unsavedChangesGuard],
  },
  { path: ':id', component: ClienteFichaPage },
];
