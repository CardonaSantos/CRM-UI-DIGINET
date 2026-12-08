import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
  output,
} from '@angular/core';
import { AppAlert, AppField, AppInput, AppSection, AppSelect } from '@nova/app';
import {
  type Plantilla,
  categoriaPlantilla,
  idiomaPlantilla,
} from '../data-access/whatsapp.models';
import { motivoNoEnviable, pideImagen, problemaImagen } from './campana-datos';
import { PlantillaBurbuja } from './plantilla-burbuja';

/** Qué se va a enviar: la plantilla, la imagen si la pide y cómo se verá. */
@Component({
  selector: 'nv-campana-mensaje',
  imports: [
    AppSection,
    AppField,
    AppSelect,
    AppInput,
    AppAlert,
    PlantillaBurbuja,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <app-section title="Mensaje">
      <app-field
        label="Plantilla aprobada"
        for="campana-plantilla"
        hint="Las que llevan variables, carrusel, video o documento no se pueden enviar en campañas"
      >
        <app-select
          inputId="campana-plantilla"
          placeholder="Elige una plantilla"
          [options]="opciones()"
          [value]="elegida()?.id ?? null"
          (valueChange)="elegir.emit($event)"
        />
      </app-field>
      @if (sinEnviables()) {
        <app-alert tone="warning" title="No hay plantillas para enviar"
          >Crea una sin variables y espera a que WhatsApp la apruebe.</app-alert
        >
      }
      @if (conImagen()) {
        <app-field
          label="Dirección de la imagen"
          for="campana-imagen"
          hint="Un enlace público (https://…) a un JPG o PNG"
        >
          <app-input inputId="campana-imagen" type="url" [(value)]="imagen" />
        </app-field>
      }
      @if (elegida(); as p) {
        <div class="w-full max-w-sm">
          <nv-plantilla-burbuja
            [componentes]="p.components"
            [imagen]="vistaImagen()"
          />
        </div>
      }
    </app-section>
  `,
})
export class CampanaMensaje {
  readonly plantillas = input.required<readonly Plantilla[]>();
  readonly elegida = input<Plantilla | null>(null);
  readonly imagen = model('');
  readonly elegir = output<string | null>();

  /** Primero las que se pueden enviar. */
  protected readonly opciones = computed(() =>
    this.plantillas()
      .map((p) => {
        const motivo = motivoNoEnviable(p);
        const detalle = `${categoriaPlantilla(p.category)}, ${idiomaPlantilla(p.language)}`;
        return {
          value: p.id,
          label: `${p.name} · ${motivo ?? detalle}`,
          disabled: motivo !== null,
        };
      })
      .sort((a, b) => Number(a.disabled) - Number(b.disabled)),
  );
  protected readonly sinEnviables = computed(() =>
    this.opciones().every((o) => o.disabled),
  );
  protected readonly conImagen = computed(() => pideImagen(this.elegida()));
  protected readonly vistaImagen = computed(() =>
    problemaImagen(this.imagen()) ? null : this.imagen().trim(),
  );
}
