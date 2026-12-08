import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  numberAttribute,
} from '@angular/core';
import { Router } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { lucideFileText, lucidePrinter } from '@ng-icons/lucide';
import {
  AppAlert,
  AppButton,
  AppDataReady,
  AppDataState,
  AppEmptyState,
  AppField,
  AppPage,
  type AppPageAction,
  AppSelect,
  injectUrlState,
  urlId,
} from '@nova/app';
import { Authorization, CRM_PERMISSION } from '@nova/core/auth';
import {
  injectDocumentoContrato,
  injectPlantillas,
} from '../data-access/contratos.queries';
import { ContratoHoja } from '../ui/contrato-hoja';
import { avisoSinRellenar } from '../ui/plantilla-datos';

/** El contrato de una instalación: se elige la plantilla y se imprime desde el navegador. */
@Component({
  selector: 'nv-contrato-print-page',
  imports: [
    AppPage,
    AppField,
    AppSelect,
    AppAlert,
    AppButton,
    AppDataState,
    AppDataReady,
    AppEmptyState,
    ContratoHoja,
  ],
  providers: [provideIcons({ lucideFileText, lucidePrinter })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page
      [title]="titulo()"
      [backLink]="ficha()"
      [breadcrumbs]="migas()"
      [actions]="acciones()"
    >
      <div class="mx-auto flex w-full max-w-3xl flex-col gap-4">
        <app-data-state [query]="plantillas" loadingShape="block">
          <ng-template appDataReady let-pagina>
            @if (pagina.data.length) {
              <app-field
                class="print:hidden"
                label="Plantilla"
                for="contrato-plantilla"
              >
                <app-select
                  inputId="contrato-plantilla"
                  placeholder="Elige una plantilla"
                  [options]="opciones()"
                  [value]="elegida()"
                  (valueChange)="elegir($event)"
                />
              </app-field>
            }
          </ng-template>
        </app-data-state>

        @if (plantillas.data()?.data?.length === 0) {
          <app-empty-state
            icon="lucideFileText"
            title="Todavía no hay plantillas de contrato"
            [description]="
              administra ? undefined : 'Pide a un administrador que cree una.'
            "
          >
            @if (administra) {
              <app-button appEmptyActions (click)="crearPlantilla()"
                >Nueva plantilla</app-button
              >
            }
          </app-empty-state>
        } @else if (elegida() !== null) {
          <app-data-state
            [query]="contrato"
            loadingShape="block"
            [loadingLines]="10"
          >
            <ng-template appDataReady let-datos>
              @if (aviso(); as mensaje) {
                <app-alert
                  class="print:hidden"
                  tone="warning"
                  title="Revisa antes de imprimir"
                  >{{ mensaje }}</app-alert
                >
              }
              <nv-contrato-hoja [documento]="datos" />
            </ng-template>
          </app-data-state>
        }
      </div>
    </app-page>
  `,
})
export class ContratoPrintPage {
  private readonly router = inject(Router);
  protected readonly administra = inject(Authorization).can(
    CRM_PERMISSION.PLANTILLAS_CONTRATO_ADMINISTRAR,
  );

  /** `:instalacionId` de la ruta. */
  readonly instalacionId = input.required({ transform: numberAttribute });

  private readonly url = injectUrlState({ plantilla: urlId() });
  protected readonly plantillas = injectPlantillas(() => ({
    limit: 100,
    sortBy: 'nombre',
    sortDir: 'asc',
  }));
  protected readonly opciones = computed(() =>
    (this.plantillas.data()?.data ?? []).map((p) => ({
      value: p.id,
      label: p.nombre,
    })),
  );
  /** Con una sola plantilla no hay nada que elegir. */
  protected readonly elegida = computed(() => {
    const opciones = this.opciones();
    return (
      this.url.value().plantilla ??
      (opciones.length === 1 ? opciones[0].value : null)
    );
  });
  protected readonly contrato = injectDocumentoContrato(
    () => this.instalacionId(),
    () => this.elegida(),
  );

  protected readonly titulo = computed(
    () => `Contrato · Instalación #${this.instalacionId()}`,
  );
  protected readonly ficha = computed(
    () => `/instalaciones/${this.instalacionId()}`,
  );
  protected readonly migas = computed(() => [
    { label: 'Instalaciones', link: '/instalaciones' },
    { label: `#${this.instalacionId()}`, link: this.ficha() },
    { label: 'Contrato' },
  ]);
  protected readonly aviso = computed(() =>
    avisoSinRellenar(this.contrato.data()?.documento.contenido ?? ''),
  );
  protected readonly acciones = computed<readonly AppPageAction[]>(() => [
    {
      label: 'Imprimir',
      icon: 'lucidePrinter',
      primary: true,
      disabled: !this.contrato.data(),
      run: () => window.print(),
    },
  ]);

  protected elegir(plantilla: number | null): void {
    this.url.patch({ plantilla });
  }

  protected crearPlantilla(): void {
    void this.router.navigate(['/contratos/plantillas/nueva']);
  }
}
