import { ChangeDetectionStrategy, Component, computed, effect, inject, input, numberAttribute, signal, untracked } from '@angular/core';
import { FormField, form, maxLength, submit } from '@angular/forms/signals';
import { Router } from '@angular/router';
import {
  AppConfirm,
  confirmSave,
  AppButton,
  AppDataReady,
  AppDataState,
  AppField,
  AppFormActions,
  AppGrid,
  AppInput,
  AppKeyValue,
  type AppKeyValueItem,
  AppNavigationHistory,
  AppPage,
  AppSection,
  AppSelect,
  AppSpan,
  AppToast,
  formatMoney,
  injectUnsavedChanges,
  serverFieldErrors,
} from '@nova/app';
import { toApiError } from '@nova/shared/util';
import { type PlanInternetDetalle, SERVICIO_DESAPARECIDO } from '../data-access/servicios.models';
import { injectActualizarPlan, injectPlan } from '../data-access/servicios.queries';
import { OPCIONES_ESTADO } from '../ui/estado-opciones';
import { nombreDuplicado, nombreRules } from '../ui/formulario';
import { type PlanEdicionValue, planCambios, planEdicionValue } from '../ui/plan-form';
import { PrecioDialog } from '../ui/precio-dialog';

const LISTA = '/servicios/internet';

/** Los clientes siempre; el resto solo si hay: es lo que impide eliminar el plan. */
export function usoDelPlan({ clientes, clientesFacturables, uso }: PlanInternetDetalle): AppKeyValueItem[] {
  const historial: AppKeyValueItem[] = [
    { label: 'Clientes eliminados', value: uso.clientesEliminados },
    { label: 'Accesos de internet', value: uso.accesos },
    { label: 'Instalaciones', value: uso.instalaciones },
    { label: 'Desinstalaciones', value: uso.desinstalaciones },
    { label: 'Homologaciones PPPoE', value: uso.homologaciones },
  ];
  return [
    { label: 'Clientes', value: clientes },
    { label: 'Se les factura', value: clientesFacturables },
    ...historial.filter((item) => item.value),
  ];
}

@Component({
  selector: 'nv-plan-edit-page',
  imports: [
    AppPage,
    AppGrid,
    AppSpan,
    AppSection,
    AppDataState,
    AppDataReady,
    AppField,
    AppInput,
    AppSelect,
    AppKeyValue,
    AppButton,
    AppFormActions,
    FormField,
    PrecioDialog,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page [title]="titulo()" [backLink]="lista" [breadcrumbs]="migas()">
      <app-data-state [query]="plan" loadingShape="block" [loadingLines]="4">
        <ng-template appDataReady let-detalle>
          <app-grid [cols]="{ base: 1, lg: 3 }">
            <form novalidate [appSpan]="{ lg: 2 }" (submit)="onSubmit($event)">
              <app-section title="Datos del plan">
                <app-field label="Nombre" for="plan-nombre" [field]="f.nombre">
                  <app-input inputId="plan-nombre" [formField]="f.nombre" />
                </app-field>
                <app-field label="Velocidad" for="plan-velocidad" hint="Opcional. Ej.: 20 Mbps" [field]="f.velocidad">
                  <app-input inputId="plan-velocidad" [formField]="f.velocidad" />
                </app-field>
                <app-field label="Estado" for="plan-estado" hint="Inactivo: no se asigna a más clientes" [field]="f.estado">
                  <app-select inputId="plan-estado" [options]="estados" [formField]="f.estado" />
                </app-field>
                <app-form-actions submitLabel="Guardar cambios" [loading]="actualizar.isPending()" (cancelled)="volver()" />
              </app-section>
            </form>
            <div class="flex min-w-0 flex-col gap-4">
              <app-section title="Precio">
                <p class="font-heading text-2xl font-semibold tabular-nums">{{ money(detalle.precio) }}</p>
                <app-button variant="outline" (click)="cambiandoPrecio.set(true)">Cambiar precio</app-button>
              </app-section>
              <app-section title="Uso del plan">
                <app-key-value [items]="uso(detalle)" />
              </app-section>
            </div>
          </app-grid>
          <nv-precio-dialog [plan]="detalle" [(open)]="cambiandoPrecio" />
        </ng-template>
      </app-data-state>
    </app-page>
  `,
})
export class PlanEditPage {
  private readonly router = inject(Router);
  private readonly history = inject(AppNavigationHistory);
  private readonly toast = inject(AppToast);
  private readonly confirm = inject(AppConfirm);
  protected readonly actualizar = injectActualizarPlan();

  /** `:id` de la ruta. */
  readonly id = input.required({ transform: numberAttribute });

  protected readonly plan = injectPlan(() => this.id());
  protected readonly estados = OPCIONES_ESTADO;
  protected readonly lista = LISTA;
  protected readonly money = formatMoney;
  protected readonly uso = usoDelPlan;
  protected readonly cambiandoPrecio = signal(false);

  protected readonly titulo = computed(() => this.plan.data()?.nombre ?? 'Plan');
  protected readonly migas = computed(() => [
    { label: 'Servicios' },
    { label: 'Servicio principal', link: LISTA },
    { label: this.titulo() },
  ]);

  /** Los datos con los que se llenó el formulario: contra ellos se decide qué cambió. */
  private original: PlanInternetDetalle | null = null;
  private readonly model = signal<PlanEdicionValue>(planEdicionValue(null));
  protected readonly f = form(this.model, (p) => {
    nombreRules(p.nombre);
    maxLength(p.velocidad, 100, { message: 'Máximo 100 caracteres' });
  });

  readonly unsaved = injectUnsavedChanges(() => this.f().dirty());

  constructor() {
    // Con cambios sin guardar, una recarga de datos no pisa lo escrito.
    effect(() => {
      const plan = this.plan.data();
      if (!plan) return;
      untracked(() => {
        if (this.f().dirty()) return;
        this.original = plan;
        this.f().reset(planEdicionValue(plan));
      });
    });
  }

  protected volver(): void {
    this.history.back(LISTA);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.f, async () => {
      const original = this.original;
      if (!original) return undefined;
      const cambios = planCambios(original, this.model());
      if (Object.keys(cambios).length) {
        if (!(await confirmSave(this.confirm, `del plan «${original.nombre}»`))) return undefined;
        try {
          await this.actualizar.mutateAsync({ id: original.id, cambios });
        } catch (error) {
          const duplicado = nombreDuplicado(error);
          if (duplicado) return [{ kind: 'server', message: duplicado, fieldTree: this.f.nombre }];
          if (SERVICIO_DESAPARECIDO.includes(toApiError(error).codigo)) {
            this.unsaved.markSaved();
            await this.router.navigateByUrl(LISTA, { replaceUrl: true });
          }
          return serverFieldErrors(this.f, error);
        }
        this.toast.success('Plan guardado');
      }
      this.unsaved.markSaved();
      this.volver();
      return undefined;
    });
  }
}
