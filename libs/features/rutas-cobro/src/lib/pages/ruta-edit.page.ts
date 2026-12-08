import { ChangeDetectionStrategy, Component, computed, effect, inject, input, numberAttribute, untracked } from '@angular/core';
import { submit } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { lucideTrash2 } from '@ng-icons/lucide';
import {
  AppAlert,
  AppConfirm,
  AppDataReady,
  AppDataState,
  AppNavigationHistory,
  AppPage,
  type AppPageAction,
  AppToast,
  confirmSave,
  injectUnsavedChanges,
  serverFieldErrors,
} from '@nova/app';
import { toApiError } from '@nova/shared/util';
import { RUTA_DESAPARECIDA, type RutaDetalle, estaAbierta } from '../data-access/rutas-cobro.models';
import { injectActualizarRuta, injectRutaDetalle } from '../data-access/rutas-cobro.queries';
import { injectRutaAcciones } from '../ui/ruta-acciones';
import { RutaEditor } from '../ui/ruta-editor';
import { rutaCambios, rutaForm, rutaValue } from '../ui/ruta-form';
import { type Seleccion, crearSeleccion, elegidoDeRuta } from '../ui/ruta-seleccion';

const LISTA = '/rutas-cobro';

const cuantos = (n: number, uno: string, varios: string) => (n ? `${n} ${n === 1 ? uno : varios}` : null);

/** Qué pasa con los clientes al guardar, para la confirmación. */
function resumen(seleccion: Seleccion): string | undefined {
  const partes = [cuantos(seleccion.agregados(), 'cliente agregado', 'clientes agregados'), cuantos(seleccion.quitados(), 'cliente quitado', 'clientes quitados')];
  const texto = partes.filter(Boolean).join(' y ');
  return texto ? `${texto}.` : undefined;
}

@Component({
  selector: 'nv-ruta-edit-page',
  imports: [AppPage, AppAlert, AppDataState, AppDataReady, RutaEditor],
  providers: [provideIcons({ lucideTrash2 })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page [title]="titulo()" [backLink]="detalle()" [breadcrumbs]="migas()" [actions]="acciones()">
      <app-data-state [query]="ruta" loadingShape="block" [loadingLines]="6">
        <ng-template appDataReady let-r>
          @if (!abierta(r)) {
            <app-alert tone="info">La ruta está cerrada: guardar los cambios no la reabre.</app-alert>
          }
          <nv-ruta-editor
            [formulario]="formulario"
            [seleccion]="seleccion"
            [esEdicion]="true"
            [cobradorActual]="r.cobrador"
            accion="Guardar cambios"
            [guardando]="actualizar.isPending()"
            (guardar)="guardar()"
            (cancelado)="volver()"
          />
        </ng-template>
      </app-data-state>
    </app-page>
  `,
})
export class RutaEditPage {
  private readonly router = inject(Router);
  private readonly history = inject(AppNavigationHistory);
  private readonly toast = inject(AppToast);
  private readonly confirm = inject(AppConfirm);
  private readonly cambios = injectRutaAcciones();
  protected readonly actualizar = injectActualizarRuta();

  /** `:id` de la ruta. */
  readonly id = input.required({ transform: numberAttribute });

  protected readonly ruta = injectRutaDetalle(() => this.id());
  protected readonly abierta = (r: RutaDetalle) => estaAbierta(r.estado);
  protected readonly detalle = computed(() => `${LISTA}/${this.id()}`);
  protected readonly titulo = computed(() => (this.ruta.data() ? `Editar «${this.ruta.data()?.nombre}»` : 'Editar ruta'));
  protected readonly migas = computed(() => [
    { label: 'Rutas de cobro', link: LISTA },
    { label: this.ruta.data()?.nombre ?? `Ruta #${this.id()}`, link: this.detalle() },
    { label: 'Editar' },
  ]);

  /** La ruta con la que se llenó el formulario: contra ella se decide qué cambió. */
  private original: RutaDetalle | null = null;
  protected readonly formulario = rutaForm();
  protected readonly seleccion = crearSeleccion();
  private readonly conCambios = () => this.formulario.f().dirty() || this.seleccion.cambiada();
  readonly unsaved = injectUnsavedChanges(this.conCambios);

  protected readonly acciones = computed<readonly AppPageAction[]>(() => {
    const r = this.ruta.data();
    if (!r) return [];
    return [{ label: 'Eliminar', icon: 'lucideTrash2', variant: 'danger', tone: 'danger', run: () => void this.eliminar(r) }];
  });

  constructor() {
    // Con cambios sin guardar, una recarga de datos no pisa lo elegido ni lo escrito.
    effect(() => {
      const ruta = this.ruta.data();
      if (!ruta) return;
      untracked(() => {
        if (this.conCambios()) return;
        this.original = ruta;
        this.formulario.f().reset(rutaValue(ruta));
        this.seleccion.cargar(ruta.clientes.map(elegidoDeRuta));
      });
    });
  }

  protected volver(): void {
    this.history.back(this.detalle());
  }

  protected guardar(): void {
    const { f, model } = this.formulario;
    void submit(f, async () => {
      const original = this.original;
      const ids = this.seleccion.ids();
      if (!original || !ids.length) return undefined;
      const cambios = rutaCambios(original, model(), { cambiados: this.seleccion.cambiada(), ids });
      if (Object.keys(cambios).length) {
        if (!(await confirmSave(this.confirm, `de la ruta «${original.nombre}»`, { description: resumen(this.seleccion) }))) return undefined;
        try {
          await this.actualizar.mutateAsync({ id: original.id, cambios });
        } catch (error) {
          if (RUTA_DESAPARECIDA.includes(toApiError(error).codigo)) await this.salir();
          return serverFieldErrors(f, error);
        }
        this.toast.success('Ruta guardada');
      }
      this.unsaved.markSaved();
      this.volver();
      return undefined;
    });
  }

  private async eliminar(r: RutaDetalle): Promise<void> {
    if (await this.cambios.eliminar(r)) await this.salir();
  }

  /** La ruta ya no existe: no hay nada que conservar. */
  private async salir(): Promise<void> {
    this.unsaved.markSaved();
    await this.router.navigateByUrl(LISTA, { replaceUrl: true });
  }
}
