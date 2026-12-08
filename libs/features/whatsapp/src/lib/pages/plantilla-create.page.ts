import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormField, submit } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { lucidePlus } from '@ng-icons/lucide';
import {
  AppCard,
  AppConfirm,
  AppField,
  AppFormActions,
  AppGrid,
  AppInput,
  AppNavigationHistory,
  AppPage,
  AppSection,
  AppSegmented,
  AppSelect,
  AppSpan,
  AppToast,
  injectUnsavedChanges,
  serverFieldErrors,
} from '@nova/app';
import {
  CATEGORIA_PLANTILLA,
  IDIOMAS_PLANTILLA,
  categoriaPlantilla,
} from '../data-access/whatsapp.models';
import { injectCrearPlantillaWhatsapp } from '../data-access/whatsapp.queries';
import { PlantillaBotones } from '../ui/plantilla-botones';
import { PlantillaBurbuja } from '../ui/plantilla-burbuja';
import { PlantillaCuerpo } from '../ui/plantilla-cuerpo';
import {
  PLANTILLA_VACIA,
  type PlantillaValue,
  componentes,
  conEjemplos,
  nombreMeta,
  nuevaPlantilla,
} from '../ui/plantilla-datos';
import { PlantillaEncabezado } from '../ui/plantilla-encabezado';
import { plantillaForm } from '../ui/plantilla-form';

const LISTA = '/whatsapp/plantillas';

@Component({
  selector: 'nv-plantilla-wa-create-page',
  imports: [
    NgTemplateOutlet,
    AppPage,
    AppGrid,
    AppSpan,
    AppCard,
    AppSection,
    AppField,
    AppInput,
    AppSelect,
    AppSegmented,
    AppFormActions,
    FormField,
    PlantillaEncabezado,
    PlantillaCuerpo,
    PlantillaBotones,
    PlantillaBurbuja,
  ],
  providers: [provideIcons({ lucidePlus })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page title="Nueva plantilla" [backLink]="lista" [breadcrumbs]="migas">
      <app-grid class="mx-auto w-full max-w-5xl" [cols]="{ base: 1, lg: 3 }">
        <form
          novalidate
          class="flex min-w-0 flex-col gap-4"
          [appSpan]="{ base: 1, lg: 2 }"
          (submit)="onSubmit($event)"
        >
          <app-section title="Datos">
            <app-field
              label="Nombre"
              for="plantilla-nombre"
              [hint]="pista()"
              [field]="f.name"
            >
              <app-input
                inputId="plantilla-nombre"
                autocomplete="off"
                [formField]="f.name"
              />
            </app-field>
            <app-field label="Idioma" for="plantilla-idioma">
              <app-select
                inputId="plantilla-idioma"
                [options]="idiomas"
                [value]="f.language().value()"
                (valueChange)="elegirIdioma($event)"
              />
            </app-field>
            <div class="flex flex-col gap-1.5">
              <app-segmented
                ariaLabel="Categoría"
                [options]="categorias"
                [value]="f.category().value()"
                (valueChange)="elegirCategoria($event)"
              />
              <p class="text-muted-foreground text-sm">
                Servicio: avisos sobre algo que el cliente ya tiene. Marketing:
                promociones. WhatsApp puede cambiar la categoría al revisarla.
              </p>
            </div>
          </app-section>
          <nv-plantilla-encabezado [f]="f" [(vista)]="imagen" />
          <nv-plantilla-cuerpo [f]="f" />
          <nv-plantilla-botones [f]="f" />
          <!-- En el teléfono, la vista previa va antes de enviar. -->
          <div class="lg:hidden">
            <ng-container [ngTemplateOutlet]="previa" />
          </div>
          <app-form-actions
            submitLabel="Enviar a revisión"
            [loading]="crear.isPending()"
            (cancelled)="volver()"
          />
        </form>
        <aside class="hidden min-w-0 lg:block">
          <div class="sticky top-4">
            <ng-container [ngTemplateOutlet]="previa" />
          </div>
        </aside>
      </app-grid>
      <ng-template #previa>
        <app-card title="Vista previa" size="sm">
          <nv-plantilla-burbuja
            [componentes]="vistaPrevia()"
            [imagen]="imagen()"
          />
        </app-card>
      </ng-template>
    </app-page>
  `,
})
export class PlantillaWaCreatePage {
  private readonly history = inject(AppNavigationHistory);
  private readonly router = inject(Router);
  private readonly toast = inject(AppToast);
  private readonly confirm = inject(AppConfirm);
  protected readonly crear = injectCrearPlantillaWhatsapp();

  protected readonly lista = LISTA;
  protected readonly migas = [
    { label: 'Plantillas Meta', link: LISTA },
    { label: 'Nueva' },
  ];
  protected readonly idiomas = IDIOMAS_PLANTILLA;
  protected readonly categorias = (['UTILITY', 'MARKETING'] as const).map(
    (value) => ({ value, label: CATEGORIA_PLANTILLA[value] }),
  );

  private readonly model = signal<PlantillaValue>(PLANTILLA_VACIA);
  protected readonly f = plantillaForm(this.model);
  protected readonly imagen = signal<string | null>(null);

  protected readonly pista = computed(() => {
    const nombre = nombreMeta(this.model().name);
    return nombre && nombre !== this.model().name
      ? `Se guardará como «${nombre}»`
      : 'Sin espacios ni tildes, por ejemplo aviso_corte';
  });
  protected readonly vistaPrevia = computed(() => {
    const v = this.model();
    return componentes(v).map((c) =>
      c.type === 'BODY'
        ? { ...c, text: conEjemplos(c.text ?? '', v.ejemplos) }
        : c,
    );
  });

  readonly unsaved = injectUnsavedChanges(() => this.f().dirty());

  protected elegirIdioma(idioma: string | null): void {
    if (!idioma) return;
    this.f.language().value.set(idioma);
    this.f.language().markAsDirty();
  }

  protected elegirCategoria(category: PlantillaValue['category']): void {
    this.f.category().value.set(category);
    this.f.category().markAsDirty();
  }

  protected volver(): void {
    this.history.back(LISTA);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.f, async () => {
      const body = nuevaPlantilla(this.model());
      const ok = await this.confirm.ask({
        title: `¿Enviar «${body.name}» a revisión?`,
        description: this.model().ejemplos.length
          ? 'WhatsApp la revisa antes de poder usarla. Como lleva variables, no servirá para campañas.'
          : 'WhatsApp la revisa antes de poder usarla. Aquí no se puede editar después.',
        confirmLabel: 'Enviar a revisión',
      });
      if (!ok) return undefined;
      let categoria: string | null;
      try {
        categoria = (await this.crear.mutateAsync(body)).category;
      } catch (error) {
        return serverFieldErrors(this.f, error);
      }
      this.unsaved.markSaved();
      if (categoria && categoria !== body.category) {
        this.toast.warning(
          'Plantilla enviada a revisión',
          `WhatsApp la puso en la categoría ${categoriaPlantilla(categoria)}.`,
        );
      } else {
        this.toast.success('Plantilla enviada a revisión');
      }
      await this.router.navigate([LISTA], { replaceUrl: true });
      return undefined;
    });
  }
}
