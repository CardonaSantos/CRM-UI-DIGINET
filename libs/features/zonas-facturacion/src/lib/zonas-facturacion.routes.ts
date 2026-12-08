import type { Route } from '@angular/router';
import { unsavedChangesGuard } from '@nova/app';
import { CRM_PERMISSION, permissionGuard } from '@nova/core/auth';
import { ZonaCortePage } from './pages/zona-corte.page';
import { ZonaCreatePage } from './pages/zona-create.page';
import { ZonaEditPage } from './pages/zona-edit.page';
import { ZonaListPage } from './pages/zona-list.page';

export const ZONAS_FACTURACION_ROUTES: Route[] = [
  { path: '', component: ZonaListPage },
  { path: 'nueva', component: ZonaCreatePage, canDeactivate: [unsavedChangesGuard] },
  { path: ':id/editar', component: ZonaEditPage, canDeactivate: [unsavedChangesGuard] },
  {
    path: ':id/corte',
    component: ZonaCortePage,
    // Ver la zona no basta: cambiar el corte es de administración.
    canMatch: [permissionGuard],
    data: { permission: CRM_PERMISSION.FACTURACION_ZONA_CORTE },
    canDeactivate: [unsavedChangesGuard],
  },
];
