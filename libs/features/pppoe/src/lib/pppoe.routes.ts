import type { Route } from '@angular/router';
import { unsavedChangesGuard } from '@nova/app';
import { CRM_PERMISSION as P, permissionGuard } from '@nova/core/auth';
import { AuditoriaListPage } from './pages/auditoria-list.page';
import { CuentaCreatePage } from './pages/cuenta-create.page';
import { CuentaDetailPage } from './pages/cuenta-detail.page';
import { CuentaListPage } from './pages/cuenta-list.page';
import { HomologacionListPage } from './pages/homologacion-list.page';
import { OperacionDetailPage } from './pages/operacion-detail.page';
import { OperacionListPage } from './pages/operacion-list.page';

export const PPPOE_ROUTES: Route[] = [
  { path: 'operaciones', component: OperacionListPage, canMatch: [permissionGuard], data: { permission: P.PPPOE_OPERACIONES_VER } },
  { path: 'operaciones/:id', component: OperacionDetailPage, canMatch: [permissionGuard], data: { permission: P.PPPOE_OPERACIONES_VER } },
  { path: 'cuentas', component: CuentaListPage, canMatch: [permissionGuard], data: { permission: P.PPPOE_ADMINISTRACION_VER } },
  { path: 'cuentas/nueva', component: CuentaCreatePage, canMatch: [permissionGuard], canDeactivate: [unsavedChangesGuard], data: { permission: P.PPPOE_ADMINISTRACION_VER } },
  { path: 'cuentas/:id', component: CuentaDetailPage, canMatch: [permissionGuard], data: { permission: P.PPPOE_ADMINISTRACION_VER } },
  { path: 'homologaciones', component: HomologacionListPage, canMatch: [permissionGuard], data: { permission: P.PPPOE_HOMOLOGACIONES_VER } },
  { path: 'auditoria', component: AuditoriaListPage, canMatch: [permissionGuard], data: { permission: P.PPPOE_AUDITORIA_VER } },
];
