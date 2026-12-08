import { ChangeDetectionStrategy, Component, computed, effect, input, untracked } from '@angular/core';
import { type FieldTree, FormField } from '@angular/forms/signals';
import { AppAlert, AppButton, AppCombobox, AppField, AppGrid, AppRadioGroup, AppSelect, AppSpan, AppStack } from '@nova/app';
import { ESTADO_PPPOE, injectHomologacionesOpciones } from '@nova/core/catalogs';
import { METODO, METODOS, TECNOLOGIA, TECNOLOGIAS } from '../data-access/alta.models';
import { injectCuentasDelCliente } from '../data-access/instalaciones.queries';
import { type InstalacionFormValue, preparaCuenta } from './instalacion-form';

/** Cómo se conecta: un acceso nuevo o uno que el cliente ya tiene. */
@Component({
  selector: 'nv-instalacion-conexion-campos',
  imports: [AppStack, AppGrid, AppSpan, AppField, AppRadioGroup, AppSelect, AppCombobox, AppAlert, AppButton, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-stack gap="md">
      <app-radio-group direction="row" [options]="modos()" [formField]="f().modo" />
      @if (modo() === 'NUEVO') {
        @if (prepara() && vigentes()[0]; as cuenta) {
          <app-alert tone="warning" [title]="'Este cliente ya tiene la cuenta PPPoE ' + cuenta.usuario">
            El usuario PPPoE es el mismo para el cliente: otra cuenta nueva fallaría mientras esta siga vigente. Lo normal es reutilizar su acceso.
            <app-button appAlertActions size="sm" variant="outline" (click)="usar(cuenta.accesoInternetId)">Usar ese acceso</app-button>
          </app-alert>
        }
        <app-grid [cols]="{ base: 1, md: 2 }">
          <app-field label="Tecnología" for="instalacion-tecnologia" [field]="f().tecnologia">
            <app-select inputId="instalacion-tecnologia" [options]="tecnologias" [formField]="f().tecnologia" />
          </app-field>
          <app-field label="Autenticación" for="instalacion-metodo" [field]="f().metodo">
            <app-select inputId="instalacion-metodo" [options]="metodos" [formField]="f().metodo" />
          </app-field>
          @if (prepara()) {
            <app-field [appSpan]="{ md: 2 }" label="Router" for="instalacion-router" [hint]="ayudaRouter()" [field]="f().routerId">
              <app-combobox inputId="instalacion-router" placeholder="Elegir router" [options]="routers()" [loading]="homologaciones.isLoading()" [formField]="f().routerId" />
            </app-field>
          }
        </app-grid>
        @if (sinPerfil()) {
          <app-alert tone="warning">Ningún router tiene un perfil homologado para este plan: no se puede preparar la cuenta PPPoE. Homológalo primero o elige otro plan.</app-alert>
        }
      } @else {
        <app-field label="Acceso" for="instalacion-acceso" hint="La cuenta PPPoE se conserva; no se crea otra" [field]="f().accesoId">
          <app-select inputId="instalacion-acceso" placeholder="Elegir acceso" [options]="accesos()" [formField]="f().accesoId" />
        </app-field>
      }
    </app-stack>
  `,
})
export class InstalacionConexionCampos {
  readonly f = input.required<FieldTree<InstalacionFormValue>>();

  protected readonly homologaciones = injectHomologacionesOpciones();
  private readonly cuentas = injectCuentasDelCliente(() => this.f().clienteId().value());

  protected readonly tecnologias = TECNOLOGIAS.map((value) => ({ value, label: TECNOLOGIA[value] }));
  protected readonly metodos = METODOS.map((value) => ({ value, label: METODO[value] }));

  protected readonly modo = computed(() => this.f().modo().value());
  protected readonly prepara = computed(() => preparaCuenta(this.f()().value()));
  protected readonly vigentes = computed(() => (this.cuentas.data()?.data ?? []).filter((c) => c.estadoAcceso !== 'BAJA'));
  protected readonly modos = computed(() => [
    { value: 'NUEVO' as const, label: 'Acceso nuevo' },
    { value: 'EXISTENTE' as const, label: 'Uno que ya tiene', disabled: !this.vigentes().length },
  ]);
  protected readonly accesos = computed(() =>
    this.vigentes().map((c) => ({
      value: c.accesoInternetId,
      label: [c.usuario, ESTADO_PPPOE[c.estadoCuenta]?.label ?? c.estadoCuenta, c.router.nombre].join(' · '),
    })),
  );

  private readonly delPlan = computed(() => {
    const plan = this.f().servicioInternetId().value();
    return (this.homologaciones.data() ?? []).filter((h) => h.servicioInternetId === plan);
  });
  protected readonly routers = computed(() => this.delPlan().map((h) => ({ value: h.mikrotikRouterId, label: `${h.mikrotikRouter.nombre} · perfil ${h.codigoPerfil}` })));
  protected readonly sinPerfil = computed(() => this.prepara() && this.f().servicioInternetId().value() !== null && this.homologaciones.isSuccess() && !this.delPlan().length);
  protected readonly ayudaRouter = computed(() => (this.f().servicioInternetId().value() === null ? 'Elige primero el plan' : 'Solo los que tienen perfil para el plan'));

  constructor() {
    this.proponerPlan();
    // El router depende del plan: se suelta el que ya no sirve y, si solo hay uno, se elige.
    effect(() => {
      if (!this.homologaciones.isSuccess()) return;
      const opciones = this.routers();
      untracked(() => {
        const campo = this.f().routerId();
        if (opciones.some((o) => o.value === campo.value())) return;
        campo.value.set(opciones.length === 1 ? opciones[0].value : null);
      });
    });
  }

  /** Al reutilizar un acceso se propone su plan, sin pisar uno ya elegido. */
  private proponerPlan(): void {
    effect(() => {
      if (this.modo() !== 'EXISTENTE') return;
      const acceso = this.f().accesoId().value();
      const plan = this.vigentes().find((c) => c.accesoInternetId === acceso)?.servicioInternet?.id;
      if (plan === undefined) return;
      untracked(() => {
        const campo = this.f().servicioInternetId();
        if (campo.value() === null) campo.value.set(plan);
      });
    });
  }

  protected usar(accesoId: number): void {
    this.f().modo().value.set('EXISTENTE');
    this.f().accesoId().value.set(accesoId);
    this.f().accesoId().markAsDirty();
  }
}
