import type { Route } from '@angular/router';
import { CRM_PERMISSION as P, permissionGuard } from '@nova/core/auth';
import { TareaListPage } from './pages/tarea-list.page';

export const TAREAS_ROUTES: Route[] = [
  {
    path: '',
    component: TareaListPage,
    canMatch: [permissionGuard],
    data: { permission: P.TAREAS_VER },
  },
];
