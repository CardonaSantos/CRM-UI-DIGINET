import type { Route, UrlMatcher } from '@angular/router';
import { unsavedChangesGuard } from '@nova/app';
import { CRM_PERMISSION as P, permissionGuard } from '@nova/core/auth';
import { CreditoCreatePage } from './pages/credito-create.page';
import { DocumentoCreditoPage } from './pages/documento-credito.page';
import { ExpedienteEditPage } from './pages/expediente-edit.page';
import { CreditoDetailPage } from './pages/credito-detail.page';
import { CreditoListPage } from './pages/credito-list.page';
import { PlantillaLegalFormPage } from './pages/plantilla-legal-form.page';
import { PlantillaLegalListPage } from './pages/plantilla-legal-list.page';

/** Solo un número es un crédito: `/creditos/nuevo` no debe pedir el crédito «NaN». */
const idNumerico: UrlMatcher = (segments) =>
  segments.length === 1 && /^\d+$/.test(segments[0].path) ? { consumed: segments, posParams: { id: segments[0] } } : null;

export const CREDITOS_ROUTES: Route[] = [
  { path: '', component: CreditoListPage, canMatch: [permissionGuard], data: { permission: P.CREDITOS_VER } },
  { path: 'nuevo', component: CreditoCreatePage, canMatch: [permissionGuard], canDeactivate: [unsavedChangesGuard], data: { permission: P.CREDITOS_CREAR } },
  { path: 'expediente/:clienteId', component: ExpedienteEditPage, canMatch: [permissionGuard], canDeactivate: [unsavedChangesGuard], data: { permission: P.CREDITOS_VER } },
  { path: 'plantillas', component: PlantillaLegalListPage, canMatch: [permissionGuard], data: { permission: P.CREDITOS_VER } },
  { path: 'plantillas/nueva', component: PlantillaLegalFormPage, canMatch: [permissionGuard], canDeactivate: [unsavedChangesGuard], data: { permission: P.CREDITOS_PLANTILLAS_ADMINISTRAR } },
  { path: 'plantillas/:id', component: PlantillaLegalFormPage, canMatch: [permissionGuard], canDeactivate: [unsavedChangesGuard], data: { permission: P.CREDITOS_VER } },
  { path: ':id/documento', component: DocumentoCreditoPage, canMatch: [permissionGuard], data: { permission: P.CREDITOS_VER } },
  { matcher: idNumerico, component: CreditoDetailPage, canMatch: [permissionGuard], data: { permission: P.CREDITOS_VER } },
];
