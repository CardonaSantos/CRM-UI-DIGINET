import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { FormField } from '@angular/forms/signals';
import { AppButton, AppCombobox, AppField, AppInput, AppTextarea, formatDate } from '@nova/app';
import { ROL_USUARIO_LABEL, RolUsuario } from '@nova/core/auth';
import { injectUsuariosOpciones } from '@nova/core/catalogs';
import type { CobradorRuta } from '../data-access/rutas-cobro.models';
import type { RutaFormulario } from './ruta-form';
import type { Seleccion } from './ruta-seleccion';

/** Nombre, quién la cobra y las notas. */
@Component({
  selector: 'nv-ruta-campos',
  imports: [FormField, AppField, AppInput, AppTextarea, AppCombobox, AppButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2' },
  template: `
    @let f = formulario().f;
    <div class="flex min-w-0 flex-col items-start gap-1">
      <app-field class="w-full" label="Nombre de la ruta" for="ruta-nombre" [field]="f.nombre">
        <app-input inputId="ruta-nombre" placeholder="Zona centro, primera quincena" autocomplete="off" [formField]="f.nombre" (keydown.enter)="confirmado.emit()" />
      </app-field>
      @if (sugerencia(); as nombre) {
        <app-button variant="link" size="sm" (click)="usar(nombre)">Usar «{{ nombre }}»</app-button>
      }
    </div>
    <app-field label="Cobrador" for="ruta-cobrador" [field]="f.cobradorId" hint="Puede quedar sin asignar.">
      <app-combobox inputId="ruta-cobrador" placeholder="Buscar por nombre…" [options]="cobradores()" [loading]="usuarios.isLoading()" [formField]="f.cobradorId" />
    </app-field>
    <app-field class="md:col-span-2" label="Notas para el cobrador" for="ruta-observaciones" [field]="f.observaciones">
      <app-textarea inputId="ruta-observaciones" placeholder="Por dónde empezar, horarios…" [rows]="2" [formField]="f.observaciones" />
    </app-field>
  `,
})
export class RutaCampos {
  readonly formulario = input.required<RutaFormulario>();
  readonly seleccion = input.required<Seleccion>();
  /** El que ya tiene la ruta: puede estar inactivo y no venir en las opciones. */
  readonly actual = input<CobradorRuta | null>(null);
  /** Enter en el nombre guarda, como en cualquier formulario. */
  readonly confirmado = output<void>();

  protected readonly usuarios = injectUsuariosOpciones();

  /** Primero quienes tienen rol de cobrador. */
  protected readonly cobradores = computed(() => {
    const lista = [...(this.usuarios.data() ?? [])];
    const actual = this.actual();
    if (actual && !lista.some((u) => u.id === actual.id)) lista.push(actual);
    return lista
      .sort((a, b) => Number(b.rol === RolUsuario.COBRADOR) - Number(a.rol === RolUsuario.COBRADOR) || a.nombre.localeCompare(b.nombre))
      .map((u) => ({ value: u.id, label: u.nombre, description: ROL_USUARIO_LABEL[u.rol as RolUsuario] ?? u.rol }));
  });

  /** Sin nombre y con todos los elegidos de una misma zona, se ofrece uno. */
  protected readonly sugerencia = computed(() => {
    if (this.formulario().model().nombre.trim()) return null;
    const zonas = new Set(this.seleccion().lista().map((c) => c.zona));
    const [zona] = zonas;
    return zonas.size === 1 && zona ? `${zona} · ${formatDate(new Date())}` : null;
  });

  protected usar(nombre: string): void {
    const campo = this.formulario().f.nombre();
    campo.value.set(nombre);
    campo.markAsDirty();
  }
}
