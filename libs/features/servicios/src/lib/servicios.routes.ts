import type { Route } from '@angular/router';
import { unsavedChangesGuard } from '@nova/app';
import { PlanCreatePage } from './pages/plan-create.page';
import { PlanEditPage } from './pages/plan-edit.page';
import { PlanListPage } from './pages/plan-list.page';
import { ServicioCreatePage } from './pages/servicio-create.page';
import { ServicioEditPage } from './pages/servicio-edit.page';
import { ServicioListPage } from './pages/servicio-list.page';

export const SERVICIOS_ROUTES: Route[] = [
  { path: '', pathMatch: 'full', redirectTo: 'internet' },
  { path: 'internet', component: PlanListPage },
  { path: 'internet/nuevo', component: PlanCreatePage, canDeactivate: [unsavedChangesGuard] },
  { path: 'internet/:id/editar', component: PlanEditPage, canDeactivate: [unsavedChangesGuard] },
  { path: 'adicionales', component: ServicioListPage },
  { path: 'adicionales/nuevo', component: ServicioCreatePage, canDeactivate: [unsavedChangesGuard] },
  { path: 'adicionales/:id/editar', component: ServicioEditPage, canDeactivate: [unsavedChangesGuard] },
];
