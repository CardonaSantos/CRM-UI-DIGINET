import type { Route } from '@angular/router';
import { unsavedChangesGuard } from '@nova/app';
import { CRM_PERMISSION as P, permissionGuard } from '@nova/core/auth';
import { TicketBoletaPage } from './pages/ticket-boleta.page';
import { TicketDetailPage } from './pages/ticket-detail.page';
import { TicketEditPage } from './pages/ticket-edit.page';
import { TicketListPage } from './pages/ticket-list.page';

export const TICKETS_ROUTES: Route[] = [
  {
    path: '',
    pathMatch: 'full',
    canMatch: [permissionGuard],
    data: { permission: P.TICKETS_VER },
    component: TicketListPage,
  },
  {
    path: 'tecnico',
    canMatch: [permissionGuard],
    data: { permission: P.TICKETS_TECNICO_GESTIONAR, tecnico: true },
    component: TicketListPage,
  },
  {
    path: ':id/editar',
    canMatch: [permissionGuard],
    data: { permission: P.TICKETS_VER },
    component: TicketEditPage,
    canDeactivate: [unsavedChangesGuard],
  },
  // El técnico entra a los suyos; el servidor rechaza los demás.
  { path: ':id/boleta', component: TicketBoletaPage },
  { path: ':id', component: TicketDetailPage, canDeactivate: [unsavedChangesGuard] },
];
