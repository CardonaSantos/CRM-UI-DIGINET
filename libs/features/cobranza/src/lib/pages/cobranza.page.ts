import { ChangeDetectionStrategy, Component } from '@angular/core';
import { injectSeccion } from '../ui/cobranza-secciones';
import { CasoListPage } from './caso-list.page';
import { LoteListPage } from './lote-list.page';

/** Las dos listas de cobranza: solo la que se ve pide sus datos. */
@Component({
  selector: 'nv-cobranza-page',
  imports: [CasoListPage, LoteListPage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (seccion.value() === 'casos') {
      <nv-caso-list-page />
    } @else {
      <nv-lote-list-page />
    }
  `,
})
export class CobranzaPage {
  protected readonly seccion = injectSeccion();
}
