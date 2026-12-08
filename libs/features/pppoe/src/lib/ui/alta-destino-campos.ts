import { ChangeDetectionStrategy, Component, computed, effect, input, untracked } from '@angular/core';
import { type FieldTree, FormField } from '@angular/forms/signals';
import { AppAlert, AppCombobox, AppField, AppStack } from '@nova/app';
import { injectClientesOpciones, injectHomologacionesOpciones, injectPlanesOpciones } from '@nova/core/catalogs';

/** De quién es y dónde queda: cliente, plan y un router que tenga perfil para ese plan. */
@Component({
  selector: 'nv-alta-destino-campos',
  imports: [AppStack, AppField, AppCombobox, AppAlert, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-stack gap="md">
      <app-field label="Cliente" [for]="prefijo() + '-cliente'" [field]="cliente()">
        <app-combobox [inputId]="prefijo() + '-cliente'" placeholder="Elegir cliente" [options]="clienteOpciones()" [loading]="clientes.isLoading()" [formField]="cliente()" />
      </app-field>
      <app-field label="Plan de internet" [for]="prefijo() + '-plan'" [field]="plan()">
        <app-combobox [inputId]="prefijo() + '-plan'" placeholder="Elegir plan" [options]="planOpciones()" [loading]="planes.isLoading()" [formField]="plan()" />
      </app-field>
      <app-field label="Router" [for]="prefijo() + '-router'" [hint]="plan()().value() === null ? 'Elige primero el plan' : 'Solo los que tienen perfil para el plan'" [field]="router()">
        <app-combobox [inputId]="prefijo() + '-router'" placeholder="Elegir router" [options]="routerOpciones()" [loading]="homologaciones.isLoading()" [formField]="router()" />
      </app-field>
      @if (sinPerfil()) {
        <app-alert tone="warning">Ningún router tiene un perfil homologado para este plan. Homológalo primero.</app-alert>
      }
    </app-stack>
  `,
})
export class AltaDestinoCampos {
  readonly prefijo = input.required<string>();
  readonly cliente = input.required<FieldTree<number | null>>();
  readonly plan = input.required<FieldTree<number | null>>();
  readonly router = input.required<FieldTree<number | null>>();

  protected readonly clientes = injectClientesOpciones(() => true);
  protected readonly planes = injectPlanesOpciones();
  protected readonly homologaciones = injectHomologacionesOpciones();

  protected readonly clienteOpciones = computed(() => (this.clientes.data() ?? []).map((c) => ({ value: c.id, label: c.nombre })));
  protected readonly planOpciones = computed(() =>
    (this.planes.data() ?? []).filter((p) => p.estado === 'ACTIVO').map((p) => ({ value: p.id, label: [p.nombre, p.velocidad].filter(Boolean).join(' · ') })),
  );
  protected readonly routerOpciones = computed(() => {
    const plan = this.plan()().value();
    return (this.homologaciones.data() ?? [])
      .filter((h) => h.servicioInternetId === plan)
      .map((h) => ({ value: h.mikrotikRouterId, label: `${h.mikrotikRouter.nombre} · perfil ${h.codigoPerfil}` }));
  });
  protected readonly sinPerfil = computed(() => this.plan()().value() !== null && this.homologaciones.isSuccess() && !this.routerOpciones().length);

  constructor() {
    // El router depende del plan: se suelta el que ya no sirve y, si solo hay uno, se elige.
    effect(() => {
      if (!this.homologaciones.isSuccess()) return;
      const opciones = this.routerOpciones();
      untracked(() => {
        const campo = this.router()();
        if (opciones.some((o) => o.value === campo.value())) return;
        campo.value.set(opciones.length === 1 ? opciones[0].value : null);
      });
    });
  }
}
