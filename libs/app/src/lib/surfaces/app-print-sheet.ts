import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, computed, effect, inject, input } from '@angular/core';

/** Hoja completa (carta), media carta y rollos térmicos de 80 y 56 mm. */
export type AppPrintFormat = 'carta' | 'media-carta' | 'ticket' | 'ticket-56';

const HOJA: Record<AppPrintFormat, string> = {
  carta: 'w-full max-w-3xl gap-5 rounded-xl p-5 text-sm sm:p-8 print:max-w-none print:p-0',
  'media-carta': 'w-[139.7mm] max-w-full gap-3 rounded-xl p-5 text-xs print:mx-0 print:max-w-none print:p-0',
  ticket: 'w-[80mm] max-w-full gap-2 p-[4mm] font-mono text-xs font-semibold print:mx-0',
  'ticket-56': 'w-[56mm] max-w-full gap-1.5 p-[2mm] font-mono text-[10px] leading-tight font-semibold print:mx-0',
};

/** Papel de cada formato; en los rollos el alto lo da el contenido. */
const PAPEL: Record<AppPrintFormat, { tamano: string; margen: string } | { ancho: number } | null> = {
  carta: null,
  'media-carta': { tamano: '5.5in 8.5in', margen: '8mm' },
  ticket: { ancho: 80 },
  'ticket-56': { ancho: 56 },
};

/** Píxeles CSS a milímetros. */
const aMm = (px: number) => Math.ceil((px * 25.4) / 96);

/**
 * Hoja para imprimir o guardar como PDF desde el navegador. Se ve como papel en cualquier tema y, al
 * imprimir, el menú y las barras desaparecen (reglas en `app-theme.css`). Dentro, texto y divisiones
 * simples: sin componentes con colores del tema.
 *
 * `format="ticket"` y `"ticket-56"`: rollo térmico de 80 o 56 mm; la página sale sin márgenes y del alto del contenido.
 * `carta` no toca la página (vale el papel que se elija al imprimir); `media-carta` la fija a 5.5 × 8.5 in.
 */
@Component({
  selector: 'app-print-sheet',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'clases()', '(window:beforeprint)': 'ajustarPagina()' },
  template: '<ng-content />',
})
export class AppPrintSheet {
  readonly format = input<AppPrintFormat>('carta');

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly document = inject(DOCUMENT);
  private regla: HTMLStyleElement | null = null;

  protected readonly clases = computed(
    () => `mx-auto flex flex-col border bg-white text-black shadow-sm print:rounded-none print:border-0 print:shadow-none ${HOJA[this.format()]}`,
  );

  constructor() {
    effect(() => this.ajustarPagina());
    inject(DestroyRef).onDestroy(() => this.quitarRegla());
  }

  /** El tamaño de la página solo se puede decir con una regla `@page`: se pone mientras exista la hoja. */
  protected ajustarPagina(): void {
    const papel = PAPEL[this.format()];
    if (!papel) return this.quitarRegla();
    this.regla ??= this.document.head.appendChild(this.document.createElement('style'));
    if ('tamano' in papel) {
      this.regla.textContent = `@media print { @page { size: ${papel.tamano}; margin: ${papel.margen}; } }`;
      return;
    }
    const alto = aMm(this.host.offsetHeight);
    const tamano = alto > 0 ? `size: ${papel.ancho}mm ${Math.max(alto + 4, papel.ancho + 1)}mm; ` : '';
    this.regla.textContent = `@media print { @page { ${tamano}margin: 0; } }`;
  }

  private quitarRegla(): void {
    this.regla?.remove();
    this.regla = null;
  }
}
