import { ChangeDetectionStrategy, Component, computed, effect, inject, input, numberAttribute, untracked } from '@angular/core';
import { submit } from '@angular/forms/signals';
import { Router } from '@angular/router';
import {
  AppConfirm,
  confirmSave,
  AppButton,
  AppDataReady,
  AppDataState,
  AppFormActions,
  AppGrid,
  AppKeyValue,
  AppNavigationHistory,
  AppPage,
  AppSection,
  AppSpan,
  AppToast,
  formatNumber,
  injectUnsavedChanges,
  serverFieldErrors,
} from '@nova/app';
import { Authorization, CRM_PERMISSION } from '@nova/core/auth';
import { toApiError } from '@nova/shared/util';
import { ZONA_DESAPARECIDA, type ZonaFacturacion } from '../data-access/zonas.models';
import { injectActualizarZona, injectZona } from '../data-access/zonas.queries';
import { CorteResumen } from '../ui/corte-resumen';
import { ZonaCampos } from '../ui/zona-campos';
import { zonaCambios, zonaForm, zonaValue } from '../ui/zona-form';

const LISTA = '/facturacion-zona';

@Component({
  selector: 'nv-zona-edit-page',
  imports: [
    AppPage,
    AppGrid,
    AppSpan,
    AppSection,
    AppDataState,
    AppDataReady,
    AppKeyValue,
    AppButton,
    AppFormActions,
    ZonaCampos,
    CorteResumen,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page [title]="titulo()" [backLink]="lista" [breadcrumbs]="migas()">
      <app-data-state [query]="zona" loadingShape="block" [loadingLines]="6">
        <ng-template appDataReady let-detalle>
          <app-grid [cols]="{ base: 1, lg: 3 }">
            <!-- El formulario va primero: en móvil lo secundario queda debajo. -->
            <form class="flex flex-col gap-4" novalidate [appSpan]="{ lg: 2 }" (submit)="onSubmit($event)">
              <nv-zona-campos [f]="formulario.f" />
              <app-form-actions submitLabel="Guardar cambios" [loading]="actualizar.isPending()" (cancelled)="volver()" />
            </form>
            <div class="flex min-w-0 flex-col gap-4">
              <app-section title="Corte por mora">
                <nv-corte-resumen [corte]="detalle.corte" />
                @if (puedeCortar) {
                  <app-button variant="outline" (click)="configurarCorte()">Configurar corte</app-button>
                }
              </app-section>
              <app-section title="Uso de la zona">
                <app-key-value
                  [items]="[
                    { label: 'Clientes', value: numero(detalle.clientesCount) },
                    { label: 'Facturas', value: numero(detalle.facturasCount) },
                  ]"
                />
              </app-section>
            </div>
          </app-grid>
        </ng-template>
      </app-data-state>
    </app-page>
  `,
})
export class ZonaEditPage {
  private readonly router = inject(Router);
  private readonly history = inject(AppNavigationHistory);
  private readonly toast = inject(AppToast);
  private readonly confirm = inject(AppConfirm);
  protected readonly actualizar = injectActualizarZona();
  protected readonly puedeCortar = inject(Authorization).can(CRM_PERMISSION.FACTURACION_ZONA_CORTE);

  /** `:id` de la ruta. */
  readonly id = input.required({ transform: numberAttribute });

  protected readonly zona = injectZona(() => this.id());
  protected readonly lista = LISTA;
  protected readonly numero = formatNumber;

  protected readonly titulo = computed(() => this.zona.data()?.nombre || 'Zona');
  protected readonly migas = computed(() => [
    { label: 'Facturación por zona', link: LISTA },
    { label: this.titulo() },
  ]);

  /** Los datos con los que se llenó el formulario: contra ellos se decide qué cambió. */
  private original: ZonaFacturacion | null = null;
  protected readonly formulario = zonaForm(() => this.zona.data() ?? null);
  readonly unsaved = injectUnsavedChanges(() => this.formulario.f().dirty());

  constructor() {
    // Con cambios sin guardar, una recarga de datos no pisa lo escrito.
    effect(() => {
      const zona = this.zona.data();
      if (!zona) return;
      untracked(() => {
        if (this.formulario.f().dirty()) return;
        this.original = zona;
        this.formulario.f().reset(zonaValue(zona));
      });
    });
  }

  protected volver(): void {
    this.history.back(LISTA);
  }

  /** Si hay cambios sin guardar, el guard de la ruta pregunta antes de salir. */
  protected configurarCorte(): void {
    void this.router.navigate([LISTA, this.id(), 'corte']);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    const { f, model } = this.formulario;
    void submit(f, async () => {
      const original = this.original;
      if (!original) return undefined;
      const cambios = zonaCambios(original, model());
      if (Object.keys(cambios).length) {
        if (!(await confirmSave(this.confirm, `de la zona «${original.nombre}»`))) return undefined;
        try {
          await this.actualizar.mutateAsync({ id: original.id, cambios });
        } catch (error) {
          if (ZONA_DESAPARECIDA.includes(toApiError(error).codigo)) {
            this.unsaved.markSaved();
            await this.router.navigateByUrl(LISTA, { replaceUrl: true });
          }
          return serverFieldErrors(f, error);
        }
        this.toast.success('Zona guardada');
      }
      this.unsaved.markSaved();
      this.volver();
      return undefined;
    });
  }
}
