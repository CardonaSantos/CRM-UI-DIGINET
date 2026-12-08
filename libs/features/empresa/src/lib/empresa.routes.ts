import type { Route } from '@angular/router';
import { unsavedChangesGuard } from '@nova/app';
import { EmpresaPage } from './pages/empresa.page';

/** `/empresa`: página única, sin lista, alta ni detalle. */
export const EMPRESA_ROUTES: Route[] = [{ path: '', component: EmpresaPage, canDeactivate: [unsavedChangesGuard] }];
