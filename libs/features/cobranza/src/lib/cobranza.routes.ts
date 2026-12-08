import type { Route } from '@angular/router';
import { CasoDetailPage } from './pages/caso-detail.page';
import { CobranzaPage } from './pages/cobranza.page';
import { LoteDetailPage } from './pages/lote-detail.page';

export const COBRANZA_ROUTES: Route[] = [
  { path: '', pathMatch: 'full', component: CobranzaPage },
  { path: 'casos/:id', component: CasoDetailPage },
  { path: 'lotes/:id', component: LoteDetailPage },
];
