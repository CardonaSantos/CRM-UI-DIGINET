import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { type FieldTree, FormField } from '@angular/forms/signals';
import { AppCombobox, AppComboboxMulti, AppField, AppGrid } from '@nova/app';
import { RolUsuario } from '@nova/core/auth';
import { injectUsuariosOpciones } from '@nova/core/catalogs';

/** Un responsable y los apoyos que hagan falta. */
@Component({
  selector: 'app-operacion-equipo-campos',
  imports: [AppGrid, AppField, AppCombobox, AppComboboxMulti, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-grid [cols]="{ base: 1, md: 2 }">
      <app-field label="Técnico responsable" for="operacion-responsable" [field]="responsable()">
        <app-combobox inputId="operacion-responsable" placeholder="Sin asignar" [options]="tecnicos()" [loading]="usuarios.isLoading()" [formField]="responsable()" />
      </app-field>
      <app-field label="Apoyo" for="operacion-apoyo" [field]="apoyos()">
        <app-combobox-multi inputId="operacion-apoyo" placeholder="Agregar técnicos…" [options]="candidatos()" [formField]="apoyos()" />
      </app-field>
    </app-grid>
  `,
})
export class OperacionEquipoCampos {
  readonly responsable = input.required<FieldTree<number | null>>();
  readonly apoyos = input.required<FieldTree<number[]>>();
  /** Ya asignados: se muestran aunque no estén en el catálogo. */
  readonly asignados = input<readonly { value: number; label: string }[]>([]);

  protected readonly usuarios = injectUsuariosOpciones();
  protected readonly tecnicos = computed(() => {
    const catalogo = (this.usuarios.data() ?? []).filter((u) => u.rol === RolUsuario.TECNICO).map((u) => ({ value: u.id, label: u.nombre }));
    return [...catalogo, ...this.asignados().filter((a) => !catalogo.some((c) => c.value === a.value))];
  });
  protected readonly candidatos = computed(() => this.tecnicos().filter((t) => t.value !== this.responsable()().value()));
}
