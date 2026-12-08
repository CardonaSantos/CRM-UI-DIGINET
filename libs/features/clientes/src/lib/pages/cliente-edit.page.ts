import { ChangeDetectionStrategy, Component, computed, effect, inject, input, numberAttribute, signal, untracked } from '@angular/core';
import { form, submit } from '@angular/forms/signals';
import { Router } from '@angular/router';
import {
  AppAlert,
  AppConfirm,
  confirmSave,
  AppDataReady,
  AppDataState,
  AppFormActions,
  AppGrid,
  AppKeyValue,
  type AppKeyValueItem,
  AppNavigationHistory,
  AppPage,
  type AppPageAction,
  AppSection,
  AppSpan,
  AppStack,
  AppToast,
  injectUnsavedChanges,
  serverFieldErrors,
} from '@nova/app';
import { toApiError } from '@nova/shared/util';
import {
  CLIENTE_DESAPARECIDO,
  CLIENTE_ESTADO_PPPOE,
  CLIENTE_MODIFICADO,
  type ClienteEdicion,
  ESTADO_COBRANZA,
  type ContactoDatos,
} from '../data-access/clientes.models';
import {
  injectActualizarCliente,
  injectActualizarContacto,
  injectAgregarContacto,
  injectClienteEdicion,
  injectQuitarContacto,
} from '../data-access/clientes.queries';
import { type ClienteRef, injectClienteAcciones } from '../ui/cliente-acciones';
import { ClienteContactos, type ContactoItem } from '../ui/cliente-contactos';
import { ClienteDatosCampos } from '../ui/cliente-datos-campos';
import { CLIENTE_VACIO, type ClienteFormValue, clienteCambios, clienteRules, clienteValue } from '../ui/cliente-form';
import { ClienteServicioCampos } from '../ui/cliente-servicio-campos';
import { ClienteUbicacionCampos } from '../ui/cliente-ubicacion-campos';

const LISTA = '/clientes';

/** Lo que se ve pero no se edita aquí: la cobranza sale de las facturas; la IP y el router, de PPPoE. */
export function datosDeSoloLectura(c: ClienteEdicion): AppKeyValueItem[] {
  return [
    { label: 'Cobranza', value: ESTADO_COBRANZA[c.estadoCobranza].label },
    { label: 'IP', value: c.ip },
    { label: 'Puerta de enlace', value: c.gateway },
    { label: 'Máscara', value: c.mascara },
    { label: 'Router', value: c.mikrotik?.nombre },
  ];
}

/** Edición por secciones. Los contactos adicionales se guardan al momento: tienen su propio ciclo. */
@Component({
  selector: 'nv-cliente-edit-page',
  imports: [
    AppPage,
    AppStack,
    AppGrid,
    AppSpan,
    AppSection,
    AppAlert,
    AppKeyValue,
    AppDataState,
    AppDataReady,
    AppFormActions,
    ClienteDatosCampos,
    ClienteUbicacionCampos,
    ClienteServicioCampos,
    ClienteContactos,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page [title]="titulo()" [backLink]="lista" [breadcrumbs]="migas()" [actions]="acciones()">
      <app-data-state [query]="cliente" loadingShape="block" [loadingLines]="6">
        <ng-template appDataReady let-c>
          <app-grid [cols]="{ base: 1, lg: 3 }">
            <form novalidate [appSpan]="{ lg: 2 }" (submit)="onSubmit($event)">
              <app-stack gap="md">
                <app-section title="1. Datos del cliente">
                  <nv-cliente-datos-campos [f]="f" />
                </app-section>
                <app-section title="2. Ubicación">
                  <nv-cliente-ubicacion-campos [f]="f" />
                </app-section>
                <app-section title="3. Servicio y facturación">
                  <nv-cliente-servicio-campos [f]="f" modo="edicion" />
                </app-section>
                <app-form-actions submitLabel="Guardar cambios" [loading]="actualizar.isPending()" (cancelled)="volver()" />
              </app-stack>
            </form>
            <app-stack gap="md" class="min-w-0">
              <app-section title="Contactos adicionales" description="Se guardan al momento.">
                <nv-cliente-contactos [contactos]="contactos()" [agregar]="agregar" [editar]="editar" [quitar]="quitar" />
              </app-section>
              <app-section title="Solo lectura">
                <app-key-value [items]="soloLectura(c)" [columns]="1" />
                <app-alert tone="info">
                  La IP, el router y el acceso a internet los gestiona la cuenta PPPoE; la cobranza la calcula el servidor con las facturas.
                  El contrato y los archivos están en la ficha del cliente.
                </app-alert>
              </app-section>
            </app-stack>
          </app-grid>
        </ng-template>
      </app-data-state>
    </app-page>
  `,
})
export class ClienteEditPage {
  private readonly router = inject(Router);
  private readonly history = inject(AppNavigationHistory);
  private readonly toast = inject(AppToast);
  private readonly confirm = inject(AppConfirm);
  private readonly accionesCliente = injectClienteAcciones();
  protected readonly actualizar = injectActualizarCliente();
  private readonly agregarContacto = injectAgregarContacto();
  private readonly actualizarContacto = injectActualizarContacto();
  private readonly quitarContacto = injectQuitarContacto();

  /** `:id` de la ruta. */
  readonly id = input.required({ transform: numberAttribute });

  protected readonly cliente = injectClienteEdicion(() => this.id());
  protected readonly lista = LISTA;
  protected readonly soloLectura = datosDeSoloLectura;
  protected readonly contactos = computed<ContactoItem[]>(() => this.cliente.data()?.contactos ?? []);
  protected readonly titulo = computed(() => {
    const c = this.cliente.data();
    return c ? `${c.nombre} ${c.apellidos ?? ''}`.trim() : 'Cliente';
  });
  protected readonly migas = computed(() => [{ label: 'Clientes', link: LISTA }, { label: this.titulo() }]);

  /** Eliminar vive aquí, junto a lo que se edita, y no en la ficha. */
  protected readonly acciones = computed<readonly AppPageAction[]>(() => {
    const c = this.cliente.data();
    if (!c) return [];
    const ref = { id: c.id, nombreCompleto: this.titulo(), excluidoDelCorte: false };
    return [{ label: 'Eliminar cliente', icon: 'lucideTrash2', tone: 'danger', run: () => void this.eliminar(ref) }];
  });

  private async eliminar(ref: ClienteRef): Promise<void> {
    if (!(await this.accionesCliente.borrar(ref))) return;
    this.unsaved.markSaved();
    await this.router.navigateByUrl(LISTA, { replaceUrl: true });
  }

  /** Los datos con los que se llenó el formulario: contra ellos se decide qué cambió. */
  private original: ClienteEdicion | null = null;
  private readonly model = signal<ClienteFormValue>(CLIENTE_VACIO);
  protected readonly f = form(this.model, (p) => clienteRules(p, false));

  readonly unsaved = injectUnsavedChanges(() => this.f().dirty());

  constructor() {
    // Con cambios sin guardar, una recarga de datos no pisa lo escrito.
    effect(() => {
      const cliente = this.cliente.data();
      if (!cliente) return;
      untracked(() => {
        if (this.f().dirty()) return;
        this.cargar(cliente);
      });
    });
  }

  private cargar(cliente: ClienteEdicion): void {
    this.original = cliente;
    this.f().reset(clienteValue(cliente));
  }

  protected readonly agregar = async (contacto: ContactoDatos): Promise<void> => {
    await this.agregarContacto.mutateAsync({ id: this.id(), contacto });
    this.toast.success('Contacto agregado');
  };
  protected readonly editar = async (actual: ContactoItem, datos: ContactoDatos): Promise<void> => {
    await this.actualizarContacto.mutateAsync({ id: this.id(), contactoId: actual.id, cambios: datos });
    this.toast.success('Contacto guardado');
  };
  protected readonly quitar = async (actual: ContactoItem): Promise<void> => {
    await this.quitarContacto.mutateAsync({ id: this.id(), contactoId: actual.id });
    this.toast.success('Contacto quitado');
  };

  protected volver(): void {
    this.history.back(LISTA);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.f, async () => {
      const original = this.original;
      if (!original) return undefined;
      const cambios = clienteCambios(original, this.model());
      // Solo el nombre y sin tocar: no hay nada que guardar.
      if (Object.keys(cambios).length === 1 && cambios.nombre === original.nombre) {
        this.unsaved.markSaved();
        this.volver();
        return undefined;
      }
      const ok = await confirmSave(this.confirm, `del cliente «${this.titulo()}»`);
      if (!ok) return undefined;
      try {
        await this.actualizar.mutateAsync({ id: original.id, cambios });
      } catch (error) {
        const { codigo, message } = toApiError(error);
        if (CLIENTE_DESAPARECIDO.includes(codigo)) {
          this.unsaved.markSaved();
          await this.router.navigateByUrl(LISTA, { replaceUrl: true });
        } else if (codigo === CLIENTE_MODIFICADO) {
          // Cambió mientras se editaba: se vuelve a leer y se parte de lo nuevo.
          const recarga = await this.cliente.refetch();
          if (recarga.data) this.cargar(recarga.data);
        } else if (codigo === CLIENTE_ESTADO_PPPOE) {
          return [{ kind: 'server', message, fieldTree: this.f.estado }];
        }
        return serverFieldErrors(this.f, error);
      }
      this.toast.success('Cliente guardado');
      this.unsaved.markSaved();
      this.volver();
      return undefined;
    });
  }
}
