import { ChangeDetectionStrategy, Component, computed, effect, inject, input, numberAttribute, signal, untracked } from '@angular/core';
import { form, submit } from '@angular/forms/signals';
import { provideIcons } from '@ng-icons/core';
import { lucideBan } from '@ng-icons/lucide';
import {
  AppAlert,
  AppButton,
  AppConfirm,
  AppDataReady,
  AppDataState,
  AppFormActions,
  AppGrid,
  AppKeyValue,
  type AppKeyValueItem,
  AppNavigationHistory,
  AppPage,
  AppSection,
  AppSpan,
  AppToast,
  confirmSave,
  injectUnsavedChanges,
  serverFieldErrors,
} from '@nova/app';
import { ESTADO_META, type MetaTicket } from '../data-access/soporte-metas.models';
import { injectActualizarMeta, injectMeta } from '../data-access/soporte-metas.queries';
import { MetaCampos } from '../ui/meta-campos';
import { injectCancelacionDeMeta } from '../ui/meta-cancelacion';
import { META_VACIA, type MetaValue, errorDeMeta, metaCambios, metaRules, metaValue } from '../ui/meta-form';

const LISTA = '/soporte/metas';

export function avanceDeMeta(m: MetaTicket): AppKeyValueItem[] {
  return [
    { label: 'Estado', value: ESTADO_META[m.estado].label },
    { label: 'Resueltos', value: `${m.avance} de ${m.objetivo} (${m.porcentaje}%)` },
    { label: 'Faltan', value: m.faltantes },
    { label: 'Proyección al ritmo actual', value: m.proyeccion },
    { label: 'Días transcurridos', value: `${m.diasTranscurridos} de ${m.diasTotales}` },
  ];
}

/** Editar una meta y ver cómo va. Una cancelada solo se mira. */
@Component({
  selector: 'nv-meta-edit-page',
  imports: [AppPage, AppGrid, AppSpan, AppSection, AppDataState, AppDataReady, AppKeyValue, AppAlert, AppButton, AppFormActions, MetaCampos],
  providers: [provideIcons({ lucideBan })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page [title]="titulo()" [backLink]="lista" [breadcrumbs]="migas()">
      <app-data-state [query]="meta" loadingShape="block" [loadingLines]="4">
        <ng-template appDataReady let-detalle>
          <app-grid [cols]="{ base: 1, lg: 3 }">
            <div class="min-w-0" [appSpan]="{ lg: 2 }">
              @if (cancelada()) {
                <app-alert tone="info">Esta meta está cancelada: ya no se puede editar. Sus fechas quedaron libres.</app-alert>
              } @else {
                <form novalidate (submit)="onSubmit($event)">
                  <app-section title="Datos de la meta">
                    <nv-meta-campos [f]="f" />
                    <app-form-actions submitLabel="Guardar cambios" [loading]="actualizar.isPending()" (cancelled)="volver()" />
                  </app-section>
                </form>
              }
            </div>
            <div class="flex min-w-0 flex-col gap-4">
              <app-section title="Cómo va">
                <app-key-value [items]="avance(detalle)" />
              </app-section>
              @if (!cancelada()) {
                <app-button class="self-start" variant="danger" leftIcon="lucideBan" [loading]="cancelacion.isPending()" (click)="cancelar(detalle)">
                  Cancelar meta
                </app-button>
              }
            </div>
          </app-grid>
        </ng-template>
      </app-data-state>
    </app-page>
  `,
})
export class MetaEditPage {
  private readonly history = inject(AppNavigationHistory);
  private readonly toast = inject(AppToast);
  private readonly confirm = inject(AppConfirm);
  protected readonly actualizar = injectActualizarMeta();
  protected readonly cancelacion = injectCancelacionDeMeta();

  /** `:id` de la ruta. */
  readonly id = input.required({ transform: numberAttribute });

  protected readonly meta = injectMeta(() => this.id());
  protected readonly lista = LISTA;
  protected readonly avance = avanceDeMeta;
  protected readonly cancelada = computed(() => this.meta.data()?.estado === 'CANCELADA');
  protected readonly titulo = computed(() => {
    const m = this.meta.data();
    return m ? `Meta de ${m.tecnico.nombre}` : 'Meta';
  });
  protected readonly migas = computed(() => [{ label: 'Soporte' }, { label: 'Metas de soporte', link: LISTA }, { label: this.titulo() }]);

  /** Los datos con los que se llenó el formulario: contra ellos se decide qué cambió. */
  private original: MetaTicket | null = null;
  private readonly model = signal<MetaValue>(META_VACIA);
  protected readonly f = form(this.model, metaRules);
  readonly unsaved = injectUnsavedChanges(() => !this.cancelada() && this.f().dirty());

  constructor() {
    // Con cambios sin guardar, una recarga de datos no pisa lo escrito.
    effect(() => {
      const meta = this.meta.data();
      if (!meta) return;
      untracked(() => {
        if (this.f().dirty() && meta.estado !== 'CANCELADA') return;
        this.original = meta;
        this.f().reset(metaValue(meta));
      });
    });
  }

  protected volver(): void {
    this.history.back(LISTA);
  }

  protected cancelar(meta: MetaTicket): void {
    void this.cancelacion.pedir(meta);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.f, async () => {
      const original = this.original;
      if (!original) return undefined;
      const cambios = metaCambios(original, this.model());
      if (Object.keys(cambios).length) {
        if (!(await confirmSave(this.confirm, `de la meta de ${original.tecnico.nombre}`))) return undefined;
        try {
          await this.actualizar.mutateAsync({ id: original.id, cambios });
        } catch (error) {
          return errorDeMeta(error, this.f) ?? serverFieldErrors(this.f, error);
        }
        this.toast.success('Meta guardada');
      }
      this.unsaved.markSaved();
      this.volver();
      return undefined;
    });
  }
}
