import { ChangeDetectionStrategy, Component, computed, effect, inject, input, numberAttribute, signal, untracked } from '@angular/core';
import { FormField, form, max, min, required, submit } from '@angular/forms/signals';
import { Router } from '@angular/router';
import {
  AppConfirm,
  AppContainer,
  AppDataReady,
  AppDataState,
  AppField,
  AppFormActions,
  AppGrid,
  AppNavigationHistory,
  AppNumberInput,
  AppPage,
  AppRadioGroup,
  AppSection,
  AppToast,
  injectUnsavedChanges,
} from '@nova/app';
import { toApiError } from '@nova/shared/util';
import { type CorteCambios, ZONA_DESAPARECIDA, type ZonaFacturacion } from '../data-access/zonas.models';
import { injectConfigurarCorte, injectZona } from '../data-access/zonas.queries';
import { type CorteValue, corteCambios, corteValue, modoConEfectos, opcionesModo, resumenCorte } from '../ui/corte-form';

const LISTA = '/facturacion-zona';

/** Modo de corte por mora de una zona. Se confirma con la contraseña (patrones §1). */
@Component({
  selector: 'nv-zona-corte-page',
  imports: [
    AppPage,
    AppContainer,
    AppSection,
    AppGrid,
    AppDataState,
    AppDataReady,
    AppField,
    AppRadioGroup,
    AppNumberInput,
    AppFormActions,
    FormField,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page [title]="titulo()" [backLink]="lista" [breadcrumbs]="migas()">
      <app-container size="sm" [padded]="false">
        <app-data-state [query]="zona" loadingShape="block" [loadingLines]="6">
          <ng-template appDataReady>
            <form class="flex flex-col gap-4" novalidate (submit)="onSubmit($event)">
              <app-section title="Modo de corte" description="Se sube un modo a la vez; bajar se puede a cualquiera.">
                <app-radio-group inputId="corte-modo" [options]="modos()" [formField]="f.modo" />
              </app-section>
              <app-section title="Cuándo se corta" description="Obligatorio mientras el corte no esté desactivado.">
                <app-grid [cols]="{ base: 1, sm: 3 }">
                  <app-field label="Facturas vencidas" for="corte-facturas" hint="De 1 a 12" [field]="f.facturasVencidas">
                    <app-number-input inputId="corte-facturas" [formField]="f.facturasVencidas" />
                  </app-field>
                  <app-field label="Días de gracia" for="corte-gracia" hint="De 0 a 30, tras el aviso" [field]="f.diasGracia">
                    <app-number-input inputId="corte-gracia" [formField]="f.diasGracia" />
                  </app-field>
                  <app-field label="Reintentos" for="corte-reintentos" hint="De 1 a 10 por cliente" [field]="f.maxReintentos">
                    <app-number-input inputId="corte-reintentos" [formField]="f.maxReintentos" />
                  </app-field>
                </app-grid>
              </app-section>
              <app-form-actions submitLabel="Guardar corte" [loading]="configurar.isPending()" (cancelled)="volver()" />
            </form>
          </ng-template>
        </app-data-state>
      </app-container>
    </app-page>
  `,
})
export class ZonaCortePage {
  private readonly router = inject(Router);
  private readonly history = inject(AppNavigationHistory);
  private readonly confirm = inject(AppConfirm);
  private readonly toast = inject(AppToast);
  protected readonly configurar = injectConfigurarCorte();

  /** `:id` de la ruta. */
  readonly id = input.required({ transform: numberAttribute });

  protected readonly zona = injectZona(() => this.id());
  protected readonly lista = LISTA;

  protected readonly titulo = computed(() => {
    const nombre = this.zona.data()?.nombre;
    return nombre ? `Corte de ${nombre}` : 'Corte de la zona';
  });
  protected readonly migas = computed(() => [
    { label: 'Facturación por zona', link: LISTA },
    { label: this.zona.data()?.nombre || 'Zona', link: `${LISTA}/${this.id()}/editar` },
    { label: 'Corte' },
  ]);

  /** Según el modo guardado (no el elegido en el formulario). */
  protected readonly modos = computed(() => {
    const corte = this.zona.data()?.corte;
    return corte ? opcionesModo(corte, new Date()) : [];
  });

  private original: ZonaFacturacion | null = null;
  private readonly model = signal<CorteValue>(corteValue(null));
  protected readonly f = form(this.model, (p) => {
    const activo = ({ valueOf }: { valueOf: (path: typeof p.modo) => string }) => valueOf(p.modo) !== 'DESACTIVADO';
    required(p.facturasVencidas, { message: 'Obligatorio con el corte activo', when: activo });
    min(p.facturasVencidas, 1, { message: 'De 1 a 12' });
    max(p.facturasVencidas, 12, { message: 'De 1 a 12' });
    required(p.diasGracia, { message: 'Obligatorio con el corte activo', when: activo });
    min(p.diasGracia, 0, { message: 'De 0 a 30' });
    max(p.diasGracia, 30, { message: 'De 0 a 30' });
    required(p.maxReintentos, { message: 'Obligatorio' });
    min(p.maxReintentos, 1, { message: 'De 1 a 10' });
    max(p.maxReintentos, 10, { message: 'De 1 a 10' });
  });

  readonly unsaved = injectUnsavedChanges(() => this.f().dirty());

  constructor() {
    effect(() => {
      const zona = this.zona.data();
      if (!zona) return;
      untracked(() => {
        if (this.f().dirty()) return;
        this.original = zona;
        this.f().reset(corteValue(zona.corte));
      });
    });
  }

  protected volver(): void {
    this.history.back(LISTA);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.f, async () => {
      const zona = this.original;
      if (!zona) return undefined;
      const cambios = corteCambios(zona.corte, this.model());
      if (Object.keys(cambios).length && !(await this.guardar(zona, cambios))) return undefined;
      this.unsaved.markSaved();
      this.volver();
      return undefined;
    });
  }

  /**
   * Pide la contraseña y guarda. Un rechazo de la zona cierra el diálogo y deja
   * el formulario; una contraseña mala (u otro fallo) lo mantiene abierto.
   */
  private async guardar(zona: ZonaFacturacion, cambios: CorteCambios): Promise<boolean> {
    let rechazo = '';
    const contrasena = await this.confirm.askPassword({
      title: 'Cambiar el corte',
      description: resumenCorte(zona.nombre, zona.corte, this.model()),
      confirmLabel: 'Guardar corte',
      tone: modoConEfectos(zona.corte.modo, this.model().modo) ? 'danger' : 'primary',
      action: async (contrasenaActual) => {
        try {
          await this.configurar.mutateAsync({ id: zona.id, body: { ...cambios, contrasenaActual } });
        } catch (error) {
          const { codigo } = toApiError(error);
          if (!codigo.startsWith('ZONA_FACTURACION')) throw error;
          rechazo = codigo;
        }
      },
    });
    if (contrasena === null) return false;
    if (rechazo) {
      // El toast con el motivo ya salió; si la zona ya no está, se vuelve a la lista.
      if (ZONA_DESAPARECIDA.includes(rechazo)) {
        this.unsaved.markSaved();
        await this.router.navigateByUrl(LISTA, { replaceUrl: true });
      }
      return false;
    }
    this.toast.success('Corte actualizado');
    return true;
  }
}
