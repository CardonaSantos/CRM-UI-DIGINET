import type { Route } from '@angular/router';
import { unsavedChangesGuard } from '@nova/app';
import { MetaCreatePage } from './pages/meta-create.page';
import { MetaEditPage } from './pages/meta-edit.page';
import { SoporteMetasPage } from './pages/soporte-metas.page';

export const SOPORTE_METAS_ROUTES: Route[] = [
  { path: '', component: SoporteMetasPage },
  { path: 'nueva', component: MetaCreatePage, canDeactivate: [unsavedChangesGuard] },
  { path: ':id/editar', component: MetaEditPage, canDeactivate: [unsavedChangesGuard] },
];
