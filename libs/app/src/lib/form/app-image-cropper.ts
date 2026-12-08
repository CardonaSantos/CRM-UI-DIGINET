import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import {
  type CropCenter,
  ZOOM_MAX,
  ZOOM_MIN,
  clampCenter,
  clampZoom,
  coverScale,
  sourceRect,
} from './image-crop';

/** Cuánto se mueve la imagen con una flecha del teclado, como fracción del marco. */
const PASO_TECLADO = 0.05;
const PASO_ZOOM = 0.1;

/**
 * Encuadre de una imagen: se arrastra para moverla y se acerca con el control de zoom, la rueda
 * o `+`/`-`. El marco tiene la proporción de salida (`aspect`, ancho/alto); con `shape="round"` se
 * oscurece lo que quedará fuera del círculo. No sube nada: `crop()` devuelve el recorte.
 * Va dentro de `app-image-crop-dialog`.
 */
@Component({
  selector: 'app-image-cropper',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-w-0 flex-col gap-4' },
  template: `
    <div
      #frame
      class="bg-muted relative mx-auto w-full max-w-md cursor-grab touch-none overflow-hidden rounded-lg select-none active:cursor-grabbing"
      [style.aspect-ratio]="aspect()"
      tabindex="0"
      role="img"
      [attr.aria-label]="ariaLabel()"
      (pointerdown)="onDown($event)"
      (pointermove)="onMove($event)"
      (pointerup)="onUp($event)"
      (pointercancel)="onUp($event)"
      (wheel)="onWheel($event)"
      (keydown)="onKey($event)"
    >
      <img
        #img
        alt=""
        draggable="false"
        class="pointer-events-none absolute max-w-none"
        [src]="src()"
        [style.width.px]="imgWidth()"
        [style.left.px]="imgLeft()"
        [style.top.px]="imgTop()"
        (load)="onLoad()"
      />
      @if (shape() === 'round') {
        <!-- Oscurece lo que queda fuera del círculo. -->
        <div
          class="pointer-events-none absolute inset-0 bg-black/50"
          style="mask-image: radial-gradient(circle closest-side, transparent 99%, black 100%)"
        ></div>
      }
    </div>
    <label class="mx-auto flex w-full max-w-md items-center gap-3 text-sm">
      <span class="text-muted-foreground shrink-0">Zoom</span>
      <input
        type="range"
        class="accent-primary w-full cursor-pointer"
        [min]="min"
        [max]="max"
        step="0.01"
        [value]="zoom()"
        [disabled]="!listo()"
        aria-label="Zoom"
        (input)="setZoom($any($event.target).valueAsNumber)"
      />
    </label>
  `,
})
export class AppImageCropper {
  /** Dirección de la imagen (un `URL.createObjectURL` del archivo elegido). */
  readonly src = input.required<string>();
  /** Ancho / alto del recorte: 1 cuadrado, 4 portada ancha. */
  readonly aspect = input(1);
  readonly shape = input<'round' | 'rect'>('rect');
  readonly ariaLabel = input('Imagen a recortar: arrástrala para encuadrarla');

  protected readonly min = ZOOM_MIN;
  protected readonly max = ZOOM_MAX;

  private readonly frame = viewChild.required<ElementRef<HTMLElement>>('frame');
  private readonly img = viewChild.required<ElementRef<HTMLImageElement>>('img');

  /** Tamaño real de la imagen y del marco, en píxeles. */
  private readonly natural = signal<{ w: number; h: number } | null>(null);
  private readonly view = signal({ w: 0, h: 0 });
  private readonly center = signal<CropCenter>({ cx: 0, cy: 0 });
  protected readonly zoom = signal(ZOOM_MIN);

  protected readonly listo = computed(() => !!this.natural() && this.view().w > 0);
  private readonly scale = computed(() => {
    const n = this.natural();
    const v = this.view();
    return n && v.w ? coverScale(n.w, n.h, v.w, v.h) * this.zoom() : 1;
  });
  protected readonly imgWidth = computed(() => (this.natural()?.w ?? 0) * this.scale());
  protected readonly imgLeft = computed(() => this.view().w / 2 - this.center().cx * this.scale());
  protected readonly imgTop = computed(() => this.view().h / 2 - this.center().cy * this.scale());

  private arrastre: { x: number; y: number } | null = null;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const frame = this.frame().nativeElement;
      const medir = () => {
        this.view.set({ w: frame.clientWidth, h: frame.clientHeight });
        this.acomodar();
      };
      medir();
      // Con la hoja inferior del móvil el ancho cambia al abrirse o girar el teléfono.
      if (typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(medir);
      observer.observe(frame);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  protected onLoad(): void {
    const el = this.img().nativeElement;
    this.natural.set({ w: el.naturalWidth, h: el.naturalHeight });
    this.zoom.set(ZOOM_MIN);
    this.center.set({ cx: el.naturalWidth / 2, cy: el.naturalHeight / 2 });
    this.acomodar();
  }

  /** Vuelve a meter el marco dentro de la imagen tras un cambio de zoom o de tamaño. */
  private acomodar(): void {
    const n = this.natural();
    const v = this.view();
    if (!n || !v.w) return;
    this.center.update((c) => clampCenter(c, n.w, n.h, v.w, v.h, this.scale()));
  }

  protected setZoom(valor: number): void {
    if (!Number.isFinite(valor)) return;
    this.zoom.set(clampZoom(valor));
    this.acomodar();
  }

  protected onDown(event: PointerEvent): void {
    this.arrastre = { x: event.clientX, y: event.clientY };
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
  }

  protected onMove(event: PointerEvent): void {
    const previo = this.arrastre;
    const n = this.natural();
    if (!previo || !n) return;
    this.arrastre = { x: event.clientX, y: event.clientY };
    this.mover((previo.x - event.clientX) / this.scale(), (previo.y - event.clientY) / this.scale());
  }

  protected onUp(event: PointerEvent): void {
    this.arrastre = null;
    const el = event.currentTarget as HTMLElement;
    if (el.hasPointerCapture(event.pointerId)) el.releasePointerCapture(event.pointerId);
  }

  protected onWheel(event: WheelEvent): void {
    event.preventDefault();
    this.setZoom(this.zoom() * (event.deltaY < 0 ? 1.1 : 1 / 1.1));
  }

  protected onKey(event: KeyboardEvent): void {
    const v = this.view();
    const paso = (dx: number, dy: number) => {
      event.preventDefault();
      this.mover((dx * v.w * PASO_TECLADO) / this.scale(), (dy * v.h * PASO_TECLADO) / this.scale());
    };
    switch (event.key) {
      case 'ArrowLeft': return paso(-1, 0);
      case 'ArrowRight': return paso(1, 0);
      case 'ArrowUp': return paso(0, -1);
      case 'ArrowDown': return paso(0, 1);
      case '+': case '=':
        event.preventDefault();
        return this.setZoom(this.zoom() + PASO_ZOOM);
      case '-':
        event.preventDefault();
        return this.setZoom(this.zoom() - PASO_ZOOM);
    }
  }

  /** `dx`, `dy` en píxeles de la imagen. */
  private mover(dx: number, dy: number): void {
    const n = this.natural();
    const v = this.view();
    if (!n) return;
    this.center.update((c) => clampCenter({ cx: c.cx + dx, cy: c.cy + dy }, n.w, n.h, v.w, v.h, this.scale()));
  }

  /**
   * Lo que se ve en el marco, a `outputWidth` píxeles de ancho (el alto sale de la proporción).
   * WebP; si el navegador no lo sabe codificar devuelve PNG. `null` si no se pudo.
   */
  crop(outputWidth: number): Promise<Blob | null> {
    const n = this.natural();
    const v = this.view();
    if (!n || !v.w) return Promise.resolve(null);
    const canvas = document.createElement('canvas');
    canvas.width = outputWidth;
    canvas.height = Math.round(outputWidth / this.aspect());
    const ctx = canvas.getContext('2d');
    if (!ctx) return Promise.resolve(null);
    const { sx, sy, sw, sh } = sourceRect(this.center(), v.w, v.h, this.scale());
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(this.img().nativeElement, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
    return new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', 0.9));
  }
}
