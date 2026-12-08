import type { Route } from '@angular/router';
import { CRM_PERMISSION as P, permissionGuard } from '@nova/core/auth';
import { ReportesPage } from './pages/reportes.page';

export const REPORTES_ROUTES: Route[] = [
  {
    path: '',
    component: ReportesPage,
    canMatch: [permissionGuard],
    data: { permission: P.REPORTES_VER },
  },
];
