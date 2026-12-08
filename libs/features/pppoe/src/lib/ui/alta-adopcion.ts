import { ChangeDetectionStrategy, Component, computed, effect, inject, input, output, signal, untracked } from '@angular/core';
import { FormField, form, maxLength, pattern, required, submit } from '@angular/forms/signals';
import { AppAlert, AppButton, AppConfirm, AppField, AppInput, AppSection, AppStack, AppToast, serverFieldErrors } from '@nova/app';
import { injectClientesOpciones, injectHomologacionesOpciones } from '@nova/core/catalogs';
import { toApiError } from '@nova/shared/util';
import { CLAVE_PPPOE_MAXIMA, type DatosAdopcion, USUARIO_PPPOE_MAXIMO, type Verificacion } from '../data-access/alta.models';
import { injectAdoptar, injectVerificar } from '../data-access/alta.queries';
import { AdopcionResultado } from './adopcion-resultado';
import { AltaDestinoCampos } from './alta-destino-campos';
import { perfilDe } from './alta-datos';

interface Formulario {
  clienteId: number | null;
  planId: number | null;
  routerId: number | null;
  usuario: string;
  clave: string;
}

const VACIO: Formulario = { clienteId: null, planId: null, routerId: null, usuario: '', clave: '' };

/** Un usuario que ya existe en el router pasa al CRM. Primero se comprueba; el router solo se lee. */
@Component({
  selector: 'nv-alta-adopcion',
  imports: [AppStack, AppSection, AppAlert, AppField, AppInput, AppButton, FormField, AltaDestinoCampos, AdopcionResultado],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form novalidate (submit)="onSubmit($event)">
      <app-stack gap="md">
        <app-alert tone="info">Para un usuario que ya está en el router. No se crea nada ni se le cambia la contraseña.</app-alert>
        <app-section title="Cuenta">
          <nv-alta-destino-campos prefijo="adopcion" [cliente]="f.clienteId" [plan]="f.planId" [router]="f.routerId" />
          <app-field label="Usuario en el router" for="adopcion-usuario" hint="Exactamente como está en MikroTik" [field]="f.usuario">
            <app-input inputId="adopcion-usuario" autocomplete="off" [formField]="f.usuario" />
          </app-field>
          <app-field label="Contraseña de ese usuario" for="adopcion-clave" hint="Contraseña del usuario en ese router" [field]="f.clave">
            <app-input inputId="adopcion-clave" type="password" autocomplete="new-password" [formField]="f.clave" />
          </app-field>
        </app-section>
        @if (verificar.isPending()) {
          <app-alert tone="info">Leyendo el router. Puede tardar hasta un minuto.</app-alert>
        } @else if (rechazo(); as mensaje) {
          <app-alert tone="danger">{{ mensaje }}</app-alert>
        } @else if (vigente(); as v) {
          <nv-adopcion-resultado [verificacion]="v" />
        }
        <div class="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <app-button variant="outline" (click)="cancelar.emit()">Cancelar</app-button>
          @if (vigente()?.puedeAdoptar) {
            <app-button [loading]="adoptar.isPending()" (click)="confirmarAdopcion()">Adoptar cuenta</app-button>
          } @else {
            <app-button type="submit" [loading]="verificar.isPending()">Comprobar en el router</app-button>
          }
        </div>
      </app-stack>
    </form>
  `,
})
export class AltaAdopcion {
  private readonly confirm = inject(AppConfirm);
  private readonly toast = inject(AppToast);
  private readonly clientes = injectClientesOpciones(() => true);
  private readonly homologaciones = injectHomologacionesOpciones();
  protected readonly verificar = injectVerificar();
  protected readonly adoptar = injectAdoptar();

  readonly clienteInicial = input<number | null>(null);
  readonly creada = output<number>();
  readonly cancelar = output();

  private readonly model = signal<Formulario>(VACIO);
  readonly f = form(this.model, (p) => {
    required(p.clienteId, { message: 'Elige el cliente' });
    required(p.planId, { message: 'Elige el plan' });
    required(p.routerId, { message: 'Elige el router' });
    required(p.usuario, { message: 'Escribe el usuario' });
    pattern(p.usuario, /^\S*$/, { message: 'No puede llevar espacios' });
    maxLength(p.usuario, USUARIO_PPPOE_MAXIMO, { message: `Máximo ${USUARIO_PPPOE_MAXIMO} caracteres` });
    required(p.clave, { message: 'Escribe la contraseña del usuario' });
    maxLength(p.clave, CLAVE_PPPOE_MAXIMA, { message: `Máximo ${CLAVE_PPPOE_MAXIMA} caracteres` });
  });

  private readonly resultado = signal<{ de: string; v: Verificacion } | null>(null);
  protected readonly rechazo = signal<string | null>(null);
  /** Solo vale mientras no se cambie nada de lo comprobado. */
  protected readonly vigente = computed(() => {
    const r = this.resultado();
    return r && r.de === JSON.stringify(this.model()) ? r.v : null;
  });

  constructor() {
    effect(() => {
      const clienteId = this.clienteInicial();
      if (clienteId !== null) untracked(() => this.f.clienteId().value.set(clienteId));
    });
  }

  private datos(): DatosAdopcion | null {
    const { clienteId, planId, routerId, usuario, clave } = this.model();
    const perfilHomologacionId = perfilDe(this.homologaciones.data(), planId, routerId);
    if (clienteId === null || perfilHomologacionId === null) return null;
    return { clienteId, perfilHomologacionId, usuarioPppoe: usuario, passwordPppoe: clave };
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.f, async () => {
      const datos = this.datos();
      if (!datos || this.verificar.isPending()) return undefined;
      const de = JSON.stringify(this.model());
      this.rechazo.set(null);
      try {
        this.resultado.set({ de, v: await this.verificar.mutateAsync(datos) });
      } catch (error) {
        this.rechazo.set(toApiError(error).message);
      }
      return undefined;
    });
  }

  protected async confirmarAdopcion(): Promise<void> {
    const datos = this.datos();
    if (!datos) return;
    const nombre = this.clientes.data()?.find((c) => c.id === datos.clienteId)?.nombre;
    const ok = await this.confirm.ask({
      title: `¿Adoptar ${datos.usuarioPppoe} para «${nombre ?? 'este cliente'}»?`,
      description: 'Se vuelve a comprobar en el router y la cuenta queda registrada en el CRM.',
      confirmLabel: 'Adoptar cuenta',
    });
    if (!ok) return;
    let hecha;
    try {
      hecha = await this.adoptar.mutateAsync(datos);
    } catch (error) {
      serverFieldErrors(this.f, error, { usuarioPppoe: 'usuario', passwordPppoe: 'clave' });
      this.resultado.set(null);
      return;
    }
    this.toast.success(`Cuenta ${hecha.usuarioPppoe} adoptada`);
    this.creada.emit(hecha.cuentaPppoeId);
  }
}
