import type { Route } from '@angular/router';
import { unsavedChangesGuard } from '@nova/app';
import { CRM_PERMISSION as P, permissionGuard } from '@nova/core/auth';
import { ContratoPrintPage } from './pages/contrato-print.page';
import { PlantillaCreatePage } from './pages/plantilla-create.page';
import { PlantillaDetailPage } from './pages/plantilla-detail.page';
import { PlantillaEditPage } from './pages/plantilla-edit.page';
import { PlantillaListPage } from './pages/plantilla-list.page';

/** Oficina lee; solo administración escribe. */
const escritura = {
  canMatch: [permissionGuard],
  canDeactivate: [unsavedChangesGuard],
  data: { permission: P.PLANTILLAS_CONTRATO_ADMINISTRAR },
};

export const CONTRATOS_ROUTES: Route[] = [
  { path: 'plantillas', component: PlantillaListPage },
  { path: 'plantillas/nueva', component: PlantillaCreatePage, ...escritura },
  { path: 'plantillas/:id', component: PlantillaDetailPage },
  {
    path: 'plantillas/:id/editar',
    component: PlantillaEditPage,
    ...escritura,
  },
  // El contrato de una instalación, listo para imprimir.
  { path: 'instalacion/:instalacionId', component: ContratoPrintPage },
];
