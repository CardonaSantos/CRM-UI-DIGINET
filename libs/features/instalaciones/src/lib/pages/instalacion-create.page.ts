import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { form, submit } from '@angular/forms/signals';
import { ActivatedRoute, Router } from '@angular/router';
import { AppConfirm, AppFormActions, AppNavigationHistory, AppPage, AppSection, AppStack, AppToast, confirmCreate, injectUnsavedChanges, serverFieldErrors } from '@nova/app';
import { injectClientesOpciones } from '@nova/core/catalogs';
import { OperacionEquipoCampos } from '@nova/core/operaciones';
import { injectCrearInstalacion } from '../data-access/instalaciones.queries';
import { InstalacionClienteCampos } from '../ui/instalacion-cliente-campos';
import { InstalacionConexionCampos } from '../ui/instalacion-conexion-campos';
import { InstalacionCostosCampos } from '../ui/instalacion-costos-campos';
import { INSTALACION_VACIA, type InstalacionFormValue, instalacionNueva, instalacionRules, preparaCuenta } from '../ui/instalacion-form';
import { InstalacionVisitaCampos } from '../ui/instalacion-visita-campos';

const LISTA = '/instalaciones';

/** Alta de una instalación. Desde la ficha llega con el cliente elegido (`?clienteId=`). */
@Component({
  selector: 'nv-instalacion-create-page',
  imports: [AppPage, AppStack, AppSection, AppFormActions, InstalacionClienteCampos, InstalacionConexionCampos, InstalacionVisitaCampos, OperacionEquipoCampos, InstalacionCostosCampos],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page title="Nueva instalación" [backLink]="lista" [breadcrumbs]="migas">
      <form novalidate (submit)="onSubmit($event)">
        <app-stack gap="md">
          <app-section title="1. Cliente y plan">
            <nv-instalacion-cliente-campos [f]="f" />
          </app-section>
          <app-section title="2. Conexión">
            <nv-instalacion-conexion-campos [f]="f" />
          </app-section>
          <app-section title="3. Visita y trabajo">
            <nv-instalacion-visita-campos [f]="f" [conFecha]="true" />
          </app-section>
          <app-section title="4. Técnicos">
            <app-operacion-equipo-campos [responsable]="f.responsableId" [apoyos]="f.apoyoIds" />
          </app-section>
          <app-section title="5. Costos y cobro">
            <nv-instalacion-costos-campos [f]="f" />
          </app-section>
          <app-form-actions submitLabel="Crear instalación" [loading]="crear.isPending()" (cancelled)="volver()" />
        </app-stack>
      </form>
    </app-page>
  `,
})
export class InstalacionCreatePage {
  private readonly router = inject(Router);
  private readonly history = inject(AppNavigationHistory);
  private readonly toast = inject(AppToast);
  private readonly confirm = inject(AppConfirm);
  protected readonly crear = injectCrearInstalacion();
  private readonly clientes = injectClientesOpciones(() => true);

  protected readonly lista = LISTA;
  protected readonly migas = [{ label: 'Instalaciones', link: LISTA }, { label: 'Nueva instalación' }];

  private readonly model = signal<InstalacionFormValue>({ ...INSTALACION_VACIA, clienteId: Number(inject(ActivatedRoute).snapshot.queryParamMap.get('clienteId')) || null });
  protected readonly f = form(this.model, (p) => instalacionRules(p, true));

  readonly unsaved = injectUnsavedChanges(() => this.f().dirty());

  protected volver(): void {
    this.history.back(LISTA);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.f, async () => {
      const valor = this.model();
      const cliente = this.clientes.data()?.find((c) => c.id === valor.clienteId)?.nombre;
      const ok = await confirmCreate(this.confirm, cliente ? `la instalación de «${cliente}»` : 'la instalación', {
        description: preparaCuenta(valor) ? 'Se preparará su cuenta PPPoE; el servicio no se activa todavía.' : undefined,
        confirmLabel: 'Crear instalación',
      });
      if (!ok) return undefined;
      let creada;
      try {
        creada = await this.crear.mutateAsync(instalacionNueva(valor));
      } catch (error) {
        return serverFieldErrors(this.f, error, { mikrotikRouterId: 'routerId', direccionInstalacion: 'direccion', fechaProgramada: 'fecha', asesorId: 'asesorId' });
      }
      this.unsaved.markSaved();
      const prealta = creada.prealtaPppoe;
      // Un solo aviso: la instalación existe aunque la cuenta no se haya preparado.
      if (prealta.estado === 'FALLIDA') this.toast.warning(`Instalación creada, pero la cuenta PPPoE no se preparó. ${prealta.mensaje ?? ''}`.trim());
      else this.toast.success(prealta.usuario ? `Instalación creada con la cuenta ${prealta.usuario}` : 'Instalación creada');
      await this.router.navigate([LISTA, creada.instalacion.id], { replaceUrl: true });
      return undefined;
    });
  }
}
