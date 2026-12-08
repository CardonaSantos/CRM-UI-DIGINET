import type { Route } from '@angular/router';

import { unsavedChangesGuard } from '@nova/app';
import { CRM_PERMISSION as P, permissionGuard } from '@nova/core/auth';
import { DesinstalacionAutorizacionesPage } from './pages/desinstalacion-autorizaciones.page';
import { DesinstalacionCreatePage } from './pages/desinstalacion-create.page';
import { DesinstalacionDetailPage } from './pages/desinstalacion-detail.page';
import { DesinstalacionEditPage } from './pages/desinstalacion-edit.page';
import { DesinstalacionListPage } from './pages/desinstalacion-list.page';

export const DESINSTALACIONES_ROUTES: Route[] = [
  { path: '', pathMatch: 'full', component: DesinstalacionListPage, canMatch: [permissionGuard], data: { permission: P.DESINSTALACIONES_VER } },
  { path: 'autorizaciones', component: DesinstalacionAutorizacionesPage, canMatch: [permissionGuard], data: { permission: P.DESINSTALACIONES_AUTORIZAR } },
  { path: 'nueva', component: DesinstalacionCreatePage, canMatch: [permissionGuard], canDeactivate: [unsavedChangesGuard], data: { permission: P.DESINSTALACIONES_CREAR } },
  { path: ':id/editar', component: DesinstalacionEditPage, canMatch: [permissionGuard], canDeactivate: [unsavedChangesGuard], data: { permission: P.DESINSTALACIONES_CREAR } },
  { path: ':id', component: DesinstalacionDetailPage, canMatch: [permissionGuard], data: { permission: P.DESINSTALACIONES_VER } },
];
