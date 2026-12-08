import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { submit } from '@angular/forms/signals';
import { Router } from '@angular/router';
import {
  AppConfirm,
  AppNavigationHistory,
  AppPage,
  AppToast,
  confirmCreate,
  formatMoney,
  formatNumber,
  injectUnsavedChanges,
  serverFieldErrors,
} from '@nova/app';
import { injectUsuariosOpciones } from '@nova/core/catalogs';
import { injectCrearRuta } from '../data-access/rutas-cobro.queries';
import { RutaEditor } from '../ui/ruta-editor';
import { rutaBody, rutaForm } from '../ui/ruta-form';
import { crearSeleccion } from '../ui/ruta-seleccion';

const LISTA = '/rutas-cobro';

@Component({
  selector: 'nv-ruta-create-page',
  imports: [AppPage, RutaEditor],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page title="Nueva ruta" [backLink]="lista" [breadcrumbs]="migas">
      <nv-ruta-editor
        [formulario]="formulario"
        [seleccion]="seleccion"
        accion="Crear ruta"
        [guardando]="crear.isPending()"
        (guardar)="guardar()"
        (cancelado)="volver()"
      />
    </app-page>
  `,
})
export class RutaCreatePage {
  private readonly router = inject(Router);
  private readonly history = inject(AppNavigationHistory);
  private readonly toast = inject(AppToast);
  private readonly confirm = inject(AppConfirm);
  private readonly usuarios = injectUsuariosOpciones();
  protected readonly crear = injectCrearRuta();

  protected readonly lista = LISTA;
  protected readonly migas = [{ label: 'Rutas de cobro', link: LISTA }, { label: 'Nueva ruta' }];

  protected readonly formulario = rutaForm();
  protected readonly seleccion = crearSeleccion();
  readonly unsaved = injectUnsavedChanges(() => this.formulario.f().dirty() || this.seleccion.cambiada());

  /** El guard de la ruta pregunta si hay cambios. */
  protected volver(): void {
    this.history.back(LISTA);
  }

  protected guardar(): void {
    const { f, model } = this.formulario;
    void submit(f, async () => {
      const ids = this.seleccion.ids();
      if (!ids.length) return undefined;
      const cobrador = this.usuarios.data()?.find((u) => u.id === model().cobradorId)?.nombre;
      const ok = await confirmCreate(this.confirm, `la ruta «${model().nombre.trim()}»`, {
        confirmLabel: 'Crear ruta',
        description: `${formatNumber(ids.length)} ${ids.length === 1 ? 'cliente' : 'clientes'} que deben ${formatMoney(this.seleccion.deuda())} · ${cobrador ? 'cobra ' + cobrador : 'sin cobrador asignado'}.`,
      });
      if (!ok) return undefined;
      let id: number;
      try {
        id = (await this.crear.mutateAsync(rutaBody(model(), ids))).id;
      } catch (error) {
        return serverFieldErrors(f, error);
      }
      this.unsaved.markSaved();
      this.toast.success('Ruta creada');
      await this.router.navigate([LISTA, id], { replaceUrl: true });
      return undefined;
    });
  }
}
