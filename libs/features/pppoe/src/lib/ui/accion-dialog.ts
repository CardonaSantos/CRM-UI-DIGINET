import { ChangeDetectionStrategy, Component, computed, effect, inject, model, output, signal, untracked } from '@angular/core';
import { FormField, form, maxLength, minLength, required, submit } from '@angular/forms/signals';
import { AppAlert, AppDialog, AppField, AppFormActions, AppInput, AppTextarea, AppToast } from '@nova/app';
import { injectProvisionar } from '../data-access/alta.queries';
import type { Ejecucion } from '../data-access/operaciones.models';
import { injectAccionDeCuenta, injectReintentar } from '../data-access/operaciones.queries';
import { type AccionPppoe, TEXTOS, nuevaClave, pideContrasena, pideMotivo, rechazoDe } from './accion-datos';
import { resultadoDe } from './alta-datos';

const VACIO = { motivo: '', contrasena: '' };

/** Motivo y contraseña en un solo paso. Espera lo que tarde el router y no se adelanta a decir que falló. */
@Component({
  selector: 'nv-pppoe-accion-dialog',
  imports: [AppDialog, AppAlert, AppField, AppInput, AppTextarea, AppFormActions, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-dialog #dialog [title]="textos()?.titulo ?? ''" [unsaved]="f().dirty()" [open]="!!accion()" (openChange)="$event || accion.set(null)">
      @if (accion(); as a) {
        <form class="flex flex-col gap-4" novalidate (submit)="onSubmit($event)">
          <app-alert [tone]="textos()!.peligro ? 'danger' : 'info'">{{ textos()!.aviso(a) }}</app-alert>
          <app-field label="Motivo" for="accion-motivo" [hint]="conMotivo() ? undefined : 'Opcional'" [field]="f.motivo">
            <app-textarea inputId="accion-motivo" [rows]="2" [formField]="f.motivo" />
          </app-field>
          @if (conContrasena()) {
            <app-field label="Tu contraseña" for="accion-contrasena" [field]="f.contrasena">
              <app-input inputId="accion-contrasena" type="password" autocomplete="current-password" [formField]="f.contrasena" />
            </app-field>
          }
          @if (enviando()) {
            <app-alert tone="info">Hablando con el router. Puede tardar hasta un minuto.</app-alert>
          } @else if (rechazo(); as mensaje) {
            <app-alert tone="danger">{{ mensaje }}</app-alert>
          }
          <app-form-actions [tone]="textos()!.peligro ? 'danger' : 'primary'" [submitLabel]="textos()!.boton" [loading]="enviando()" (cancelled)="dialog.requestClose()" />
        </form>
      }
    </app-dialog>
  `,
})
export class PppoeAccionDialog {
  private readonly toast = inject(AppToast);
  private readonly deCuenta = injectAccionDeCuenta();
  private readonly reintento = injectReintentar();
  private readonly activacion = injectProvisionar();

  /** Lo que se está por pedir; `null` cierra el diálogo. */
  readonly accion = model<AccionPppoe | null>(null);
  /** El router respondió, bien o mal. */
  readonly respondida = output<Ejecucion>();

  protected readonly textos = computed(() => {
    const a = this.accion();
    return a ? TEXTOS[a.tipo] : null;
  });
  protected readonly conContrasena = computed(() => {
    const a = this.accion();
    return !!a && pideContrasena(a);
  });
  protected readonly conMotivo = computed(() => {
    const a = this.accion();
    return !!a && pideMotivo(a);
  });
  protected readonly enviando = computed(() => this.deCuenta.isPending() || this.reintento.isPending() || this.activacion.isPending());
  protected readonly rechazo = signal<string | null>(null);

  private clave = '';
  private readonly model = signal(VACIO);
  protected readonly f = form(this.model, (p) => {
    required(p.motivo, { message: 'Escribe el motivo', when: () => this.conMotivo() });
    minLength(p.motivo, 5, { message: 'Al menos 5 caracteres' });
    maxLength(p.motivo, 500, { message: 'Máximo 500 caracteres' });
    required(p.contrasena, { message: 'Ingresa tu contraseña', when: () => this.conContrasena() });
  });

  constructor() {
    // Cada apertura es una intención nueva: campos vacíos y otra clave.
    effect(() => {
      this.accion();
      untracked(() => {
        this.clave = nuevaClave();
        this.rechazo.set(null);
        this.f().reset(VACIO);
      });
    });
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.f, async () => {
      const a = this.accion();
      if (!a || this.enviando()) return undefined;
      this.rechazo.set(null);
      const { motivo, contrasena } = this.model();
      const solicitud = { motivo: motivo.trim(), contrasenaActual: pideContrasena(a) ? contrasena : '', claveIdempotencia: this.clave };
      let ejecucion: Ejecucion | null;
      try {
        if (a.tipo === 'reintentar') ejecucion = await this.reintento.mutateAsync({ operacionId: a.operacionId, solicitud });
        else if (a.tipo === 'activar') {
          const body = { contrasenaActual: contrasena, motivo: solicitud.motivo || undefined };
          ejecucion = resultadoDe(await this.activacion.mutateAsync({ cuentaId: a.cuentaId, body }));
        } else ejecucion = await this.deCuenta.mutateAsync({ cuentaId: a.cuentaId, accion: a.tipo, solicitud });
      } catch (error) {
        const { contrasena: mala, mensaje } = rechazoDe(error);
        if (mala) return [{ kind: 'server', message: mensaje, fieldTree: this.f.contrasena }];
        this.rechazo.set(mensaje);
        return undefined;
      }
      // Si falló, queda escrito en la pantalla: no se despide con un aviso que desaparece.
      if (ejecucion?.estadoOperacion === 'EXITOSA') this.toast.success(TEXTOS[a.tipo].hecho);
      this.accion.set(null);
      if (ejecucion) this.respondida.emit(ejecucion);
      return undefined;
    });
  }
}
