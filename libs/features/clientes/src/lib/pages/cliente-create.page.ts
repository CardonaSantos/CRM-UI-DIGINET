import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { form, submit } from '@angular/forms/signals';
import { Router } from '@angular/router';
import {
  AppAlert,
  AppConfirm,
  confirmCreate,
  AppFormActions,
  AppNavigationHistory,
  AppPage,
  AppSection,
  AppStack,
  AppToast,
  injectUnsavedChanges,
  serverFieldErrors,
} from '@nova/app';
import type { ContactoDatos } from '../data-access/clientes.models';
import { injectCrearCliente } from '../data-access/clientes.queries';
import { ClienteContactos, type ContactoItem } from '../ui/cliente-contactos';
import { ClienteDatosCampos } from '../ui/cliente-datos-campos';
import { CLIENTE_VACIO, type ClienteFormValue, clienteBody, clienteRules } from '../ui/cliente-form';
import { ClienteServicioCampos } from '../ui/cliente-servicio-campos';
import { ClienteUbicacionCampos } from '../ui/cliente-ubicacion-campos';

const LISTA = '/clientes';

/** Alta de un cliente por secciones. Crea también su primera factura y, con ella, su cobranza. */
@Component({
  selector: 'nv-cliente-create-page',
  imports: [
    AppPage,
    AppStack,
    AppSection,
    AppAlert,
    AppFormActions,
    ClienteDatosCampos,
    ClienteUbicacionCampos,
    ClienteServicioCampos,
    ClienteContactos,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page title="Nuevo cliente" [backLink]="lista" [breadcrumbs]="migas">
      <form novalidate (submit)="onSubmit($event)">
        <app-stack gap="md">
          <app-alert tone="info" title="Se genera su primera factura">
            Al crear el cliente se emite la primera factura del plan elegido y su cobranza queda calculada desde ese momento.
          </app-alert>
          <app-section title="1. Datos del cliente" description="Quién es y a quién llamar.">
            <nv-cliente-datos-campos [f]="f" />
          </app-section>
          <app-section title="2. Ubicación" description="Dónde se instala el servicio.">
            <nv-cliente-ubicacion-campos [f]="f" />
          </app-section>
          <app-section title="3. Servicio y facturación" description="Qué contrata y cómo se le factura.">
            <nv-cliente-servicio-campos [f]="f" modo="alta" />
          </app-section>
          <app-section title="4. Contactos adicionales" description="Más números, además del principal y la referencia.">
            <nv-cliente-contactos [contactos]="contactos()" [agregar]="agregar" [editar]="editar" [quitar]="quitar" />
          </app-section>
          <app-section title="Contrato y archivos" description="Se agregan desde la ficha del cliente, una vez creado." />
          <app-form-actions submitLabel="Crear cliente" [loading]="crear.isPending()" (cancelled)="volver()" />
        </app-stack>
      </form>
    </app-page>
  `,
})
export class ClienteCreatePage {
  private readonly router = inject(Router);
  private readonly history = inject(AppNavigationHistory);
  private readonly toast = inject(AppToast);
  private readonly confirm = inject(AppConfirm);
  protected readonly crear = injectCrearCliente();

  protected readonly lista = LISTA;
  protected readonly migas = [{ label: 'Clientes', link: LISTA }, { label: 'Nuevo cliente' }];

  private readonly model = signal<ClienteFormValue>(CLIENTE_VACIO);
  protected readonly f = form(this.model, (p) => clienteRules(p, true));

  /** Los contactos se anotan aquí y viajan con el alta: el cliente todavía no existe. */
  protected readonly contactos = signal<ContactoItem[]>([]);
  private siguiente = 1;

  readonly unsaved = injectUnsavedChanges(() => this.f().dirty() || this.contactos().length > 0);

  protected readonly agregar = (datos: ContactoDatos): Promise<void> => {
    this.contactos.update((lista) => [...lista, { ...datos, id: this.siguiente++ }]);
    return Promise.resolve();
  };
  protected readonly editar = (contacto: ContactoItem, datos: ContactoDatos): Promise<void> => {
    this.contactos.update((lista) => lista.map((c) => (c.id === contacto.id ? { ...datos, id: c.id } : c)));
    return Promise.resolve();
  };
  protected readonly quitar = (contacto: ContactoItem): Promise<void> => {
    this.contactos.update((lista) => lista.filter((c) => c.id !== contacto.id));
    return Promise.resolve();
  };

  protected volver(): void {
    this.history.back(LISTA);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.f, async () => {
      const ok = await confirmCreate(this.confirm, `el cliente «${this.model().nombre.trim()}»`, {
        description: 'Se emitirá su primera factura con el plan elegido.',
        confirmLabel: 'Crear cliente',
      });
      if (!ok) return undefined;
      try {
        await this.crear.mutateAsync(clienteBody(this.model(), this.contactos()));
      } catch (error) {
        return serverFieldErrors(this.f, error);
      }
      this.unsaved.markSaved();
      this.contactos.set([]);
      this.toast.success('Cliente creado');
      await this.router.navigateByUrl(LISTA, { replaceUrl: true });
      return undefined;
    });
  }
}
