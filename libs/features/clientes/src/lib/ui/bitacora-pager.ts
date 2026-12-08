import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { AppButton } from '@nova/app';

/** «Anteriores / Siguientes» de una bitácora paginada, con el total. Sin datos o con una sola página, no se ve. */
@Component({
  selector: 'nv-bitacora-pager',
  imports: [AppButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (totalPages() > 1) {
      <nav class="flex flex-wrap items-center justify-between gap-2" aria-label="Páginas">
        <span class="text-muted-foreground text-sm tabular-nums">Página {{ page() }} de {{ totalPages() }} · {{ total() }} registros</span>
        <div class="flex gap-2">
          <app-button variant="outline" leftIcon="lucideChevronLeft" [disabled]="page() <= 1" (click)="cambio.emit(page() - 1)">Más recientes</app-button>
          <app-button variant="outline" rightIcon="lucideChevronRight" [disabled]="page() >= totalPages()" (click)="cambio.emit(page() + 1)">
            Más antiguos
          </app-button>
        </div>
      </nav>
    }
  `,
})
export class BitacoraPager {
  readonly page = input.required<number>();
  readonly totalPages = input.required<number>();
  readonly total = input(0);
  readonly cambio = output<number>();
}
