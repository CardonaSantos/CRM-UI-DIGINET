import type { Route } from '@angular/router';
import { CRM_PERMISSION as P, permissionGuard } from '@nova/core/auth';
import { DashboardPage } from './pages/dashboard.page';
import { PanelTecnicoPage } from './pages/panel-tecnico.page';

export const DASHBOARD_ROUTES: Route[] = [
  { path: 'inicio', canMatch: [permissionGuard], data: { permission: P.DASHBOARD_VER }, component: DashboardPage },
  {
    path: 'tecnico/inicio',
    canMatch: [permissionGuard],
    data: { permission: P.DASHBOARD_TECNICO_VER },
    component: PanelTecnicoPage,
  },
];
