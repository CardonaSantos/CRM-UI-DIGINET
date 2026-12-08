import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';
import { initials } from '../core/format';
import { AppToast } from '../feedback/app-toast';
import { AppButton } from '../primitives/app-button';
import { AppImageCropDialog } from './app-image-crop-dialog';

/**
 * Una imagen que se cambia o se quita al momento: foto de perfil (`avatar`, redonda, con las
 * iniciales si no hay) o portada (`banner`, ancha). No guarda nada: avisa con `(picked)` y
 * `(removed)` y la página sube o borra; mientras tanto, `[loading]`. Valida tipo y tamaño aquí
 * para no esperar al servidor. Con `crop` (lo normal) la imagen elegida se encuadra primero en
 * `app-image-crop-dialog`: `(picked)` emite el archivo ya recortado, y cancelar no cambia nada.
 */
@Component({
  selector: 'app-image-upload',
  imports: [AppButton, AppImageCropDialog],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-w-0 flex-col gap-3' },
  template: `
    @if (shape() === 'avatar') {
      <span class="bg-muted text-muted-foreground inline-flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-full text-2xl font-medium">
        @if (src()) {
          <img [src]="src()" [alt]="alt()" class="size-full object-cover" />
        } @else {
          {{ letters() }}
        }
      </span>
    } @else {
      <div class="bg-muted text-muted-foreground flex aspect-[4/1] w-full items-center justify-center overflow-hidden rounded-lg text-sm">
        @if (src()) {
          <img [src]="src()" [alt]="alt()" class="size-full object-cover" />
        } @else {
          Sin imagen
        }
      </div>
    }
    <div class="flex flex-wrap gap-2">
      <app-button variant="outline" leftIcon="lucideUpload" [loading]="loading()" [disabled]="disabled()" (click)="picker.click()">
        {{ src() ? 'Cambiar ' + label() : 'Subir ' + label() }}
      </app-button>
      @if (src()) {
        <app-button variant="ghost" [disabled]="loading() || disabled()" (click)="removed.emit()">Quitar</app-button>
      }
      <input
        #picker
        type="file"
        class="sr-only"
        tabindex="-1"
        [accept]="accept()"
        [attr.aria-label]="'Elegir ' + label()"
        (change)="onPick($event)"
      />
    </div>
    <p class="text-muted-foreground text-xs">{{ hint() }}</p>
    @if (crop()) {
      <app-image-crop-dialog
        [file]="elegido()"
        [aspect]="proporcion()"
        [shape]="shape() === 'avatar' ? 'round' : 'rect'"
        [outputWidth]="anchoSalida()"
        [maxSizeMb]="maxSizeMb()"
        [(open)]="recortando"
        (cropped)="picked.emit($event)"
      />
    }
  `,
})
export class AppImageUpload {
  private readonly toast = inject(AppToast);

  /** Dirección de la imagen actual. */
  readonly src = input<string | null | undefined>();
  readonly shape = input<'avatar' | 'banner'>('avatar');
  /** "foto", "portada": se usa en los botones. */
  readonly label = input('imagen');
  /** Texto alternativo y, en un avatar sin foto, de donde salen las iniciales. */
  readonly name = input('');
  readonly accept = input('image/jpeg,image/png,image/webp');
  readonly maxSizeMb = input(5);
  readonly loading = input(false);
  readonly disabled = input(false);
  /** Encuadrar antes de emitir. Sin esto, `(picked)` emite el archivo tal como se eligió. */
  readonly crop = input(true);
  /** Ancho / alto del recorte; por omisión 1 en un avatar y 4 en una portada. */
  readonly aspect = input<number>();
  /** Ancho en píxeles del archivo recortado; por omisión 512 en un avatar y 1600 en una portada. */
  readonly outputWidth = input<number>();

  readonly picked = output<File>();
  readonly removed = output<void>();

  protected readonly proporcion = computed(() => this.aspect() ?? (this.shape() === 'avatar' ? 1 : 4));
  protected readonly anchoSalida = computed(() => this.outputWidth() ?? (this.shape() === 'avatar' ? 512 : 1600));
  protected readonly elegido = signal<File | null>(null);
  protected readonly recortando = signal(false);
  protected readonly letters = computed(() => initials(this.name()));
  protected readonly alt = computed(() => `${this.label()} de ${this.name()}`.trim());
  protected readonly hint = computed(() => {
    const tipos = this.accept()
      .split(',')
      .map((t) => t.trim().replace('image/', '').toUpperCase().replace('JPEG', 'JPG'))
      .join(', ');
    return `${tipos} · hasta ${this.maxSizeMb()} MB`;
  });

  protected onPick(event: Event): void {
    const el = event.target as HTMLInputElement;
    const file = el.files?.[0];
    // Se vacía para poder elegir de nuevo el mismo archivo.
    el.value = '';
    if (!file) return;
    if (!this.accept().split(',').map((t) => t.trim().toLowerCase()).includes(file.type.toLowerCase())) {
      this.toast.error(`"${file.name}" no es un tipo permitido`);
    } else if (file.size > this.maxSizeMb() * 1024 * 1024) {
      this.toast.error(`"${file.name}" pesa más de ${this.maxSizeMb()} MB`);
    } else if (this.crop()) {
      this.elegido.set(file);
      this.recortando.set(true);
    } else {
      this.picked.emit(file);
    }
  }
}
