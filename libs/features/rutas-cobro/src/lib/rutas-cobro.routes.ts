import type { CanMatchFn, Route } from '@angular/router';
import { unsavedChangesGuard } from '@nova/app';
import { CRM_PERMISSION as P, permissionGuard } from '@nova/core/auth';
import { RutaAsignadasPage } from './pages/ruta-asignadas.page';
import { RutaCobrarPage } from './pages/ruta-cobrar.page';
import { RutaCreatePage } from './pages/ruta-create.page';
import { RutaDetailPage } from './pages/ruta-detail.page';
import { RutaEditPage } from './pages/ruta-edit.page';
import { RutaListPage } from './pages/ruta-list.page';

/** Solo números: el detalle no se queda con otra ruta. */
const esId: CanMatchFn = (_, segmentos) => /^\d+$/.test(segmentos[0]?.path ?? '');

export const RUTAS_COBRO_ROUTES: Route[] = [
  { path: '', pathMatch: 'full', component: RutaListPage },
  { path: 'asignadas', canMatch: [permissionGuard], data: { permission: P.RUTAS_ASIGNADAS_VER }, component: RutaAsignadasPage },
  { path: 'asignadas/:id', canMatch: [permissionGuard], data: { permission: P.RUTAS_ASIGNADAS_VER }, component: RutaCobrarPage },
  { path: 'nuevo', component: RutaCreatePage, canDeactivate: [unsavedChangesGuard] },
  { path: ':id', canMatch: [esId], component: RutaDetailPage },
  { path: ':id/editar', canMatch: [esId], component: RutaEditPage, canDeactivate: [unsavedChangesGuard] },
];
