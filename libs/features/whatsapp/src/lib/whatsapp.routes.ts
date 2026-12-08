import type { Route } from '@angular/router';
import { unsavedChangesGuard } from '@nova/app';
import { CRM_PERMISSION as P, permissionGuard } from '@nova/core/auth';
import { CampanaCreatePage } from './pages/campana-create.page';
import { CampanaDetailPage } from './pages/campana-detail.page';
import { CampanaListPage } from './pages/campana-list.page';
import { PlantillaWaCreatePage } from './pages/plantilla-create.page';
import { PlantillaWaListPage } from './pages/plantilla-list.page';

export const WHATSAPP_ROUTES: Route[] = [
  {
    path: 'plantillas',
    component: PlantillaWaListPage,
    canMatch: [permissionGuard],
    data: { permission: P.WHATSAPP_PLANTILLAS_VER },
  },
  {
    path: 'plantillas/nueva',
    component: PlantillaWaCreatePage,
    canMatch: [permissionGuard],
    canDeactivate: [unsavedChangesGuard],
    data: { permission: P.WHATSAPP_PLANTILLAS_ADMINISTRAR },
  },
  {
    path: 'campanas',
    component: CampanaListPage,
    canMatch: [permissionGuard],
    data: { permission: P.WHATSAPP_CAMPANAS_VER },
  },
  {
    path: 'campanas/nueva',
    component: CampanaCreatePage,
    canMatch: [permissionGuard],
    canDeactivate: [unsavedChangesGuard],
    data: { permission: P.WHATSAPP_CAMPANAS_VER },
  },
  {
    path: 'campanas/:id',
    component: CampanaDetailPage,
    canMatch: [permissionGuard],
    data: { permission: P.WHATSAPP_CAMPANAS_VER },
  },
];
