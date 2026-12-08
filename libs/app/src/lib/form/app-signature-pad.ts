import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, effect, input, model, viewChild } from '@angular/core';
import { AppButton } from '../primitives/app-button';

/**
 * Recuadro para firmar con el dedo o el ratón. Entrega un PNG de trazo negro sobre blanco (es papel:
 * no cambia con el tema). `value` en `null` lo deja en blanco.
 */
@Component({
  selector: 'app-signature-pad',
  imports: [AppButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex w-full max-w-lg flex-col gap-1' },
  template: `
    <canvas
      #lienzo
      width="600"
      height="220"
      class="border-input aspect-[30/11] w-full cursor-crosshair touch-none rounded-lg border bg-white"
      role="img"
      [attr.aria-label]="label()"
      (pointerdown)="empezar($event)"
      (pointermove)="trazar($event)"
      (pointerup)="terminar()"
      (pointercancel)="terminar()"
    ></canvas>
    <div class="flex items-center justify-between gap-2">
      <span class="text-muted-foreground text-xs">Firma con el dedo o con el ratón</span>
      <app-button variant="ghost" size="sm" [disabled]="!value() || disabled()" (click)="value.set(null)">Borrar</app-button>
    </div>
  `,
})
export class AppSignaturePad {
  readonly value = model<File | null>(null);
  readonly label = input('Recuadro de firma');
  readonly disabled = input(false);

  private readonly lienzo = viewChild.required<ElementRef<HTMLCanvasElement>>('lienzo');
  private activo = false;
  private movido = false;

  constructor() {
    // Al volver a pintarse (cambio de pestaña) recupera lo ya firmado.
    afterNextRender(() => {
      const firma = this.value();
      this.limpiar();
      if (firma && typeof createImageBitmap === 'function') {
        void createImageBitmap(firma).then((imagen) => this.contexto()?.drawImage(imagen, 0, 0));
      }
    });
    effect(() => {
      if (this.value() === null) this.limpiar();
    });
  }

  protected empezar(evento: PointerEvent): void {
    const ctx = this.contexto();
    if (this.disabled() || !ctx) return;
    this.lienzo().nativeElement.setPointerCapture?.(evento.pointerId);
    this.activo = true;
    this.movido = false;
    ctx.beginPath();
    ctx.moveTo(...this.punto(evento));
  }

  protected trazar(evento: PointerEvent): void {
    const ctx = this.contexto();
    if (!this.activo || !ctx) return;
    this.movido = true;
    ctx.lineTo(...this.punto(evento));
    ctx.stroke();
  }

  /** Un toque sin arrastrar no es una firma. */
  protected terminar(): void {
    if (!this.activo) return;
    this.activo = false;
    if (!this.movido) return;
    this.lienzo().nativeElement.toBlob((blob) => {
      if (blob) this.value.set(new File([blob], 'firma-tecnico.png', { type: 'image/png' }));
    }, 'image/png');
  }

  private contexto(): CanvasRenderingContext2D | null {
    return this.lienzo().nativeElement.getContext('2d');
  }

  private limpiar(): void {
    const ctx = this.contexto();
    if (!ctx) return;
    const { width, height } = this.lienzo().nativeElement;
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = 'black';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }

  /** De la posición en pantalla a la del lienzo, que puede verse más pequeño. */
  private punto(evento: PointerEvent): [number, number] {
    const canvas = this.lienzo().nativeElement;
    const caja = canvas.getBoundingClientRect();
    const escala = caja.width ? canvas.width / caja.width : 1;
    return [(evento.clientX - caja.left) * escala, (evento.clientY - caja.top) * escala];
  }
}

/** Una firma ya guardada, sobre blanco para que se lea en cualquier tema. */
@Component({
  selector: 'app-signature-image',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block w-full max-w-xs' },
  template: `<img [src]="src()" [alt]="alt()" class="h-24 w-full rounded-lg border bg-white object-contain" />`,
})
export class AppSignatureImage {
  readonly src = input.required<string>();
  readonly alt = input.required<string>();
}
