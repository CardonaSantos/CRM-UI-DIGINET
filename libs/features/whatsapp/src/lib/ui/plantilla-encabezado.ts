import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  input,
  model,
  signal,
} from '@angular/core';
import { FormField } from '@angular/forms/signals';
import {
  AppField,
  AppFileUpload,
  AppInput,
  AppSection,
  AppSegmented,
} from '@nova/app';
import { LIMITES_PLANTILLA } from '../data-access/whatsapp.models';
import { injectSubirImagenPlantilla } from '../data-access/whatsapp.queries';
import type { TipoEncabezado } from './plantilla-datos';
import type { PlantillaForm } from './plantilla-form';

/** Sin encabezado, con un título o con una imagen (se sube al elegirla). */
@Component({
  selector: 'nv-plantilla-encabezado',
  imports: [
    AppSection,
    AppSegmented,
    AppField,
    AppInput,
    AppFileUpload,
    FormField,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <app-section title="Encabezado">
      <app-segmented
        ariaLabel="Tipo de encabezado"
        [options]="tipos"
        [value]="f().encabezado().value()"
        (valueChange)="elegir($event)"
      />
      @if (f().encabezado().value() === 'TEXT') {
        <app-field
          label="Título"
          for="plantilla-encabezado"
          [field]="f().encabezadoTexto"
        >
          <app-input
            inputId="plantilla-encabezado"
            [formField]="f().encabezadoTexto"
          />
        </app-field>
      }
      @if (f().encabezado().value() === 'IMAGE') {
        <app-field
          label="Imagen de ejemplo"
          for="plantilla-imagen"
          [hint]="
            subir.isPending()
              ? 'Subiendo…'
              : 'WhatsApp la usa para revisar la plantilla'
          "
          [field]="f().imagen"
        >
          <app-file-upload
            inputId="plantilla-imagen"
            accept="image/jpeg,image/png"
            [maxSizeMb]="maximoMb"
            [maxFiles]="1"
            [value]="archivos()"
            (valueChange)="elegirImagen($event)"
          />
        </app-field>
      }
    </app-section>
  `,
})
export class PlantillaEncabezado {
  readonly f = input.required<PlantillaForm>();
  /** Dirección local de la imagen elegida, para la vista previa. */
  readonly vista = model<string | null>(null);

  protected readonly subir = injectSubirImagenPlantilla();
  protected readonly maximoMb = LIMITES_PLANTILLA.imagenMb;
  protected readonly archivos = signal<File[]>([]);
  protected readonly tipos: { value: TipoEncabezado; label: string }[] = [
    { value: 'NINGUNO', label: 'Ninguno' },
    { value: 'TEXT', label: 'Texto' },
    { value: 'IMAGE', label: 'Imagen' },
  ];
  private local: string | null = null;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      if (this.local) URL.revokeObjectURL(this.local);
    });
  }

  protected elegir(tipo: TipoEncabezado): void {
    this.f().encabezado().value.set(tipo);
    this.f().encabezado().markAsDirty();
  }

  protected async elegirImagen(archivos: File[]): Promise<void> {
    const archivo = archivos[0];
    this.archivos.set(archivos);
    this.mostrar(archivo ?? null);
    this.f().imagen().value.set('');
    this.f().imagen().markAsDirty();
    if (!archivo) return;
    try {
      const { handle } = await this.subir.mutateAsync(archivo);
      // Si mientras tanto se eligió otra, esta ya no cuenta.
      if (this.archivos()[0] === archivo) this.f().imagen().value.set(handle);
    } catch {
      // El interceptor ya mostró el motivo.
      if (this.archivos()[0] !== archivo) return;
      this.archivos.set([]);
      this.mostrar(null);
    }
  }

  private mostrar(archivo: File | null): void {
    if (this.local) URL.revokeObjectURL(this.local);
    this.local = archivo ? URL.createObjectURL(archivo) : null;
    this.vista.set(this.local);
  }
}
