import type { Route } from '@angular/router';
import { CRM_PERMISSION as P, permissionGuard } from '@nova/core/auth';
import { JornadaDetailPage } from './pages/jornada-detail.page';
import { EnVivoPage } from './pages/en-vivo.page';
import { JornadaListPage } from './pages/jornada-list.page';

export const TRACKING_ROUTES: Route[] = [
  {
    path: '',
    component: JornadaListPage,
    canMatch: [permissionGuard],
    data: { permission: P.REAL_TIME_LOCATION_VER },
  },
  {
    path: 'en-vivo',
    component: EnVivoPage,
    canMatch: [permissionGuard],
    data: { permission: P.REAL_TIME_LOCATION_VER },
  },
  {
    path: 'jornadas/:id',
    component: JornadaDetailPage,
    canMatch: [permissionGuard],
    data: { permission: P.REAL_TIME_LOCATION_VER },
  },
];
