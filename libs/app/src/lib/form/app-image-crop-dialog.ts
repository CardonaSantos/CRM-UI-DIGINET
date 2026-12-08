import { ChangeDetectionStrategy, Component, effect, inject, input, model, output, signal, viewChild } from '@angular/core';
import { AppToast } from '../feedback/app-toast';
import { AppDialog } from '../overlay/app-dialog';
import { AppButton } from '../primitives/app-button';
import { AppImageCropper } from './app-image-cropper';
import { croppedName } from './image-crop';

/**
 * Recorte antes de subir una imagen: se elige el archivo, se encuadra aquí y solo entonces se
 * sube. Diálogo en escritorio y hoja inferior en móvil (lo hace `app-dialog`). Emite el archivo
 * ya recortado en `(cropped)`; cancelar o cerrar no emite nada, así lo que había no cambia.
 *
 * ```html
 * <app-image-crop-dialog [file]="elegido()" [aspect]="1" shape="round" [outputWidth]="512"
 *   [(open)]="recortando" (cropped)="subir($event)" />
 * ```
 */
@Component({
  selector: 'app-image-crop-dialog',
  imports: [AppDialog, AppImageCropper, AppButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-dialog [title]="title()" [description]="description()" size="md" [(open)]="open">
      @if (url(); as src) {
        <app-image-cropper [src]="src" [aspect]="aspect()" [shape]="shape()" />
      }
      <div appDialogFooter class="contents">
        <app-button variant="outline" [disabled]="procesando()" (click)="open.set(false)">Cancelar</app-button>
        <app-button [loading]="procesando()" (click)="aceptar()">Usar imagen</app-button>
      </div>
    </app-dialog>
  `,
})
export class AppImageCropDialog {
  private readonly toast = inject(AppToast);

  /** Imagen elegida por la persona. */
  readonly file = input<File | null>(null);
  /** Ancho / alto del recorte. */
  readonly aspect = input(1);
  readonly shape = input<'round' | 'rect'>('rect');
  /** Ancho en píxeles del archivo que sale; el alto sale de la proporción. */
  readonly outputWidth = input(1024);
  /** Tope del archivo recortado, en MB (el servidor rechaza lo que pase). */
  readonly maxSizeMb = input(5);
  readonly title = input('Ajusta la imagen');
  readonly description = input('Arrastra para encuadrar y usa el zoom. Se sube solo lo que ves.');
  readonly open = model(false);

  readonly cropped = output<File>();

  private readonly cropper = viewChild(AppImageCropper);
  protected readonly procesando = signal(false);

  /** La vista previa vive mientras el archivo exista; se libera al cambiar o destruirse. */
  protected readonly url = signal<string | null>(null);

  constructor() {
    effect((onCleanup) => {
      const file = this.file();
      if (!file) return this.url.set(null);
      const url = URL.createObjectURL(file);
      this.url.set(url);
      onCleanup(() => URL.revokeObjectURL(url));
    });
  }

  protected async aceptar(): Promise<void> {
    const file = this.file();
    const cropper = this.cropper();
    if (!file || !cropper) return;
    this.procesando.set(true);
    try {
      const blob = await cropper.crop(this.outputWidth());
      if (!blob) {
        this.toast.error('No se pudo recortar la imagen. Prueba con otra.');
      } else if (blob.size > this.maxSizeMb() * 1024 * 1024) {
        this.toast.error(`El recorte pesa más de ${this.maxSizeMb()} MB. Prueba con una imagen más pequeña.`);
      } else {
        this.cropped.emit(new File([blob], croppedName(file.name, blob.type), { type: blob.type }));
        this.open.set(false);
      }
    } finally {
      this.procesando.set(false);
    }
  }
}
