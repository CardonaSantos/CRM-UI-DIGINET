import type { Route } from '@angular/router';
import { CRM_PERMISSION as P, permissionGuard } from '@nova/core/auth';
import { NotificacionListPage } from './pages/notificacion-list.page';

export const NOTIFICACIONES_ROUTES: Route[] = [
  {
    path: '',
    component: NotificacionListPage,
    canMatch: [permissionGuard],
    data: { permission: P.NOTIFICACIONES_VER },
  },
];
