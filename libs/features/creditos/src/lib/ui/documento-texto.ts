import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { bloques } from './plantilla-legal-datos';

/** El texto de un documento dentro de una hoja (`app-print-sheet`): cada línea, un párrafo. */
@Component({
  selector: 'nv-documento-texto',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-2 break-words' },
  template: `
    @for (bloque of lista(); track $index) {
      @switch (bloque.tipo) {
        @case ('titulo') {
          <h3 class="mt-2 break-after-avoid font-bold">{{ bloque.texto }}</h3>
        }
        @case ('subtitulo') {
          <h4 class="break-after-avoid font-semibold">{{ bloque.texto }}</h4>
        }
        @default {
          <p>{{ bloque.texto }}</p>
        }
      }
    } @empty {
      <p>Sin texto.</p>
    }
  `,
})
export class DocumentoTexto {
  readonly texto = input.required<string>();
  protected readonly lista = computed(() => bloques(this.texto()));
}
