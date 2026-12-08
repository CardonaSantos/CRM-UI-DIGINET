import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideExternalLink,
  lucideFileText,
  lucideImage,
  lucidePhone,
  lucideReply,
  lucideVideo,
} from '@ng-icons/lucide';
import type { ComponentePlantilla } from '../data-access/whatsapp.models';

const ARCHIVO: Record<string, { icono: string; nombre: string }> = {
  IMAGE: { icono: 'lucideImage', nombre: 'Imagen' },
  VIDEO: { icono: 'lucideVideo', nombre: 'Video' },
  DOCUMENT: { icono: 'lucideFileText', nombre: 'Documento' },
};

const ICONO_BOTON: Record<string, string> = {
  URL: 'lucideExternalLink',
  PHONE_NUMBER: 'lucidePhone',
};

/** Una plantilla como la verá quien la reciba. */
@Component({
  selector: 'nv-plantilla-burbuja',
  imports: [NgIcon],
  providers: [
    provideIcons({
      lucideExternalLink,
      lucideFileText,
      lucideImage,
      lucidePhone,
      lucideReply,
      lucideVideo,
    }),
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-w-0 flex-col gap-1.5 text-sm' },
  template: `
    <div class="bg-muted flex min-w-0 flex-col gap-2 rounded-lg p-3">
      @if (encabezado(); as h) {
        @if (h.format === 'TEXT') {
          <p class="wrap-break-word font-semibold">{{ h.text }}</p>
        } @else if (h.format === 'IMAGE' && imagen()) {
          <img
            [src]="imagen()"
            alt="Imagen de ejemplo"
            class="max-h-48 w-full rounded-md object-cover"
          />
        } @else {
          <div
            class="bg-background text-muted-foreground flex h-24 items-center justify-center gap-2 rounded-md border"
          >
            <ng-icon [name]="archivo().icono" />
            {{ archivo().nombre }}
          </div>
        }
      }
      @if (cuerpo()) {
        <p class="wrap-break-word whitespace-pre-line">{{ cuerpo() }}</p>
      } @else {
        <p class="text-muted-foreground">Aquí verás el mensaje.</p>
      }
      @if (pie()) {
        <p class="text-muted-foreground wrap-break-word text-xs">{{ pie() }}</p>
      }
    </div>
    @for (boton of botones(); track $index) {
      <div
        class="bg-muted text-primary flex items-center justify-center gap-2 rounded-lg px-3 py-2 font-medium"
      >
        <ng-icon [name]="icono(boton.type)" class="shrink-0" />
        <span class="truncate">{{ boton.text || 'Botón' }}</span>
      </div>
    }
  `,
})
export class PlantillaBurbuja {
  readonly componentes = input.required<readonly ComponentePlantilla[]>();
  /** Imagen de ejemplo elegida en este equipo; las ya creadas no la traen. */
  readonly imagen = input<string | null>(null);

  protected readonly encabezado = computed(() => this.parte('HEADER'));
  protected readonly cuerpo = computed(() => this.parte('BODY')?.text ?? '');
  protected readonly pie = computed(() => this.parte('FOOTER')?.text ?? '');
  protected readonly botones = computed(
    () => this.parte('BUTTONS')?.buttons ?? [],
  );
  protected readonly archivo = computed(
    () => ARCHIVO[this.encabezado()?.format ?? ''] ?? ARCHIVO['DOCUMENT'],
  );

  protected icono(tipo: string): string {
    return ICONO_BOTON[tipo] ?? 'lucideReply';
  }

  private parte(tipo: string): ComponentePlantilla | undefined {
    return this.componentes().find((c) => c.type === tipo);
  }
}
