import { ChangeDetectionStrategy, Component, computed, effect, inject, input, model, signal, untracked } from '@angular/core';
import { FormField, form, maxLength, required, submit } from '@angular/forms/signals';
import { AppAlert, AppCombobox, AppDialog, AppField, AppFormActions, AppInput, AppKeyValue, type AppKeyValueItem, AppToast, serverFieldErrors } from '@nova/app';
import { injectPlanesOpciones, injectRoutersOpciones } from '@nova/core/catalogs';
import { CODIGO_MAXIMO, type Homologacion } from '../data-access/homologaciones.models';
import { injectCambiarCodigo, injectCrearHomologacion } from '../data-access/homologaciones.queries';
import { campoDuplicado, planTexto } from './homologacion-datos';

interface Formulario {
  mikrotikRouterId: number | null;
  servicioInternetId: number | null;
  codigoPerfil: string;
}

const VACIO: Formulario = { mikrotikRouterId: null, servicioInternetId: null, codigoPerfil: '' };

/** Alta (`homologacion` nula) y cambio del nombre del profile. Router y plan no se cambian después. */
@Component({
  selector: 'nv-homologacion-dialog',
  imports: [AppDialog, AppField, AppInput, AppCombobox, AppKeyValue, AppAlert, AppFormActions, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-dialog #dialog [title]="homologacion() ? 'Cambiar el profile' : 'Homologar un perfil'" [unsaved]="f().dirty()" [(open)]="open">
      <form class="flex flex-col gap-4" novalidate (submit)="onSubmit($event)">
        @if (homologacion(); as h) {
          <app-key-value [items]="fijos()" />
          @if (h.conteos.cuentas) {
            <app-alert tone="warning">Hay cuentas con este profile. El cambio no toca el router: se usa en las siguientes operaciones.</app-alert>
          }
        } @else {
          <app-field label="Router" for="homologacion-router" [field]="f.mikrotikRouterId">
            <app-combobox inputId="homologacion-router" placeholder="Elige el router" [options]="routerOpciones()" [loading]="routers.isLoading()" [formField]="f.mikrotikRouterId" />
          </app-field>
          <app-field label="Plan de internet" for="homologacion-plan" [field]="f.servicioInternetId">
            <app-combobox inputId="homologacion-plan" placeholder="Elige el plan" [options]="planOpciones()" [loading]="planes.isLoading()" [formField]="f.servicioInternetId" />
          </app-field>
        }
        <app-field label="Nombre del profile en el router" for="homologacion-codigo" hint="Exactamente como está en MikroTik" [field]="f.codigoPerfil">
          <app-input inputId="homologacion-codigo" autocomplete="off" [formField]="f.codigoPerfil" />
        </app-field>
        <app-form-actions [submitLabel]="homologacion() ? 'Guardar cambios' : 'Homologar'" [loading]="guardando()" (cancelled)="dialog.requestClose()" />
      </form>
    </app-dialog>
  `,
})
export class HomologacionDialog {
  private readonly toast = inject(AppToast);
  private readonly crear = injectCrearHomologacion();
  private readonly cambiar = injectCambiarCodigo();

  readonly open = model(false);
  readonly homologacion = input<Homologacion | null>(null);

  protected readonly routers = injectRoutersOpciones();
  protected readonly planes = injectPlanesOpciones();
  protected readonly routerOpciones = computed(() => (this.routers.data() ?? []).filter((r) => r.activo).map((r) => ({ value: r.id, label: r.nombre })));
  protected readonly planOpciones = computed(() =>
    (this.planes.data() ?? []).filter((p) => p.estado === 'ACTIVO').map((p) => ({ value: p.id, label: p.velocidad ? `${p.nombre} · ${p.velocidad}` : p.nombre })),
  );
  protected readonly fijos = computed((): AppKeyValueItem[] => {
    const h = this.homologacion();
    return h ? [{ label: 'Router', value: h.mikrotikRouter.nombre }, { label: 'Plan', value: planTexto(h.servicioInternet) }] : [];
  });

  private readonly model = signal<Formulario>(VACIO);
  protected readonly f = form(this.model, (p) => {
    required(p.mikrotikRouterId, { message: 'Elige el router' });
    required(p.servicioInternetId, { message: 'Elige el plan' });
    required(p.codigoPerfil, { message: 'Escribe el nombre del profile' });
    maxLength(p.codigoPerfil, CODIGO_MAXIMO, { message: `Máximo ${CODIGO_MAXIMO} caracteres` });
  });
  protected readonly guardando = computed(() => this.crear.isPending() || this.cambiar.isPending());

  constructor() {
    // Cada apertura parte de los datos del registro.
    effect(() => {
      if (!this.open()) return;
      const h = this.homologacion();
      untracked(() => this.f().reset(h ? { mikrotikRouterId: h.mikrotikRouterId, servicioInternetId: h.servicioInternetId, codigoPerfil: h.codigoPerfil } : VACIO));
    });
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.f, async () => {
      const h = this.homologacion();
      const { mikrotikRouterId, servicioInternetId, codigoPerfil } = this.model();
      const codigo = codigoPerfil.trim();
      if (h?.codigoPerfil === codigo) {
        this.open.set(false);
        return undefined;
      }
      try {
        if (h) await this.cambiar.mutateAsync({ id: h.id, codigoPerfil: codigo });
        else await this.crear.mutateAsync({ mikrotikRouterId: mikrotikRouterId as number, servicioInternetId: servicioInternetId as number, codigoPerfil: codigo });
      } catch (error) {
        const repetido = campoDuplicado(error);
        if (!repetido) return serverFieldErrors(this.f, error);
        const fieldTree = repetido.campo === 'plan' && !h ? this.f.servicioInternetId : this.f.codigoPerfil;
        return [{ kind: 'server', message: repetido.mensaje, fieldTree }];
      }
      this.toast.success(h ? 'Profile actualizado' : 'Homologación creada');
      this.open.set(false);
      return undefined;
    });
  }
}
