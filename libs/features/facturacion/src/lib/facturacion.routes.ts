import type { Route } from '@angular/router';
import { unsavedChangesGuard } from '@nova/app';
import { CRM_PERMISSION as P, permissionGuard } from '@nova/core/auth';
import { FacturaDetailPage } from './pages/factura-detail.page';
import { FacturaEditPage } from './pages/factura-edit.page';
import { FacturaEliminadaListPage } from './pages/factura-eliminada-list.page';
import { FacturaListPage } from './pages/factura-list.page';
import { FacturaPrintPage } from './pages/factura-print.page';

export const FACTURAS_ROUTES: Route[] = [
  { path: '', pathMatch: 'full', component: FacturaListPage },
  {
    path: ':id/editar',
    canMatch: [permissionGuard],
    data: { permission: P.FACTURAS_ADMINISTRAR },
    component: FacturaEditPage,
    canDeactivate: [unsavedChangesGuard],
  },
  { path: ':id/imprimir', component: FacturaPrintPage },
  { path: ':id', component: FacturaDetailPage },
];

export const FACTURAS_ELIMINADAS_ROUTES: Route[] = [{ path: '', component: FacturaEliminadaListPage }];
