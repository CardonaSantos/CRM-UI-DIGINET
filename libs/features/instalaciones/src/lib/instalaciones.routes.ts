import type { Route } from '@angular/router';

import { unsavedChangesGuard } from '@nova/app';
import { CRM_PERMISSION as P, permissionGuard } from '@nova/core/auth';
import { InstalacionAsignadasPage } from './pages/instalacion-asignadas.page';
import { InstalacionCreatePage } from './pages/instalacion-create.page';
import { InstalacionDetailPage } from './pages/instalacion-detail.page';
import { InstalacionEditPage } from './pages/instalacion-edit.page';
import { InstalacionListPage } from './pages/instalacion-list.page';
import { InstalacionTecnicaPage } from './pages/instalacion-tecnica.page';

export const INSTALACIONES_ROUTES: Route[] = [
  { path: '', pathMatch: 'full', component: InstalacionListPage, canMatch: [permissionGuard], data: { permission: P.INSTALACIONES_VER } },
  { path: 'tecnico', component: InstalacionAsignadasPage, canMatch: [permissionGuard], data: { permission: P.INSTALACIONES_TECNICO_VER } },
  { path: 'tecnico/:id', component: InstalacionTecnicaPage, canMatch: [permissionGuard], data: { permission: P.INSTALACIONES_TECNICO_VER } },
  { path: 'nueva', component: InstalacionCreatePage, canMatch: [permissionGuard], canDeactivate: [unsavedChangesGuard], data: { permission: P.INSTALACIONES_CREAR } },
  { path: ':id/editar', component: InstalacionEditPage, canMatch: [permissionGuard], canDeactivate: [unsavedChangesGuard], data: { permission: P.INSTALACIONES_EDITAR } },
  { path: ':id', component: InstalacionDetailPage, canMatch: [permissionGuard], data: { permission: P.INSTALACIONES_VER } },
];
