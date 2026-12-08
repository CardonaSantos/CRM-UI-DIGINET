import type { Route } from '@angular/router';
import { unsavedChangesGuard } from '@nova/app';
import { RouterCreatePage } from './pages/router-create.page';
import { RouterEditPage } from './pages/router-edit.page';
import { RouterListPage } from './pages/router-list.page';

export const ROUTERS_ROUTES: Route[] = [
  { path: '', component: RouterListPage },
  {
    path: 'nuevo',
    component: RouterCreatePage,
    canDeactivate: [unsavedChangesGuard],
  },
  {
    path: ':id/editar',
    component: RouterEditPage,
    canDeactivate: [unsavedChangesGuard],
  },
];
