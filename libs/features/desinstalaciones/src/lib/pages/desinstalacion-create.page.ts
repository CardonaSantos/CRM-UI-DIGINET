import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { form, submit } from '@angular/forms/signals';
import { ActivatedRoute, Router } from '@angular/router';
import { AppConfirm, AppFormActions, AppNavigationHistory, AppPage, AppSection, AppStack, AppToast, confirmCreate, injectUnsavedChanges, serverFieldErrors } from '@nova/app';
import { injectClientesOpciones } from '@nova/core/catalogs';
import { OperacionEquipoCampos } from '@nova/core/operaciones';
import { injectCrearDesinstalacion } from '../data-access/desinstalaciones.queries';
import { DesinstalacionAltaCampos } from '../ui/desinstalacion-alta-campos';
import { DESINSTALACION_VACIA, type DesinstalacionFormValue, desinstalacionNueva, desinstalacionRules } from '../ui/desinstalacion-form';
import { DesinstalacionRetiroCampos } from '../ui/desinstalacion-retiro-campos';

const LISTA = '/desinstalaciones';

/** Registrar un retiro. Desde la ficha llega con el cliente elegido (`?clienteId=`). */
@Component({
  selector: 'nv-desinstalacion-create-page',
  imports: [AppPage, AppStack, AppSection, AppFormActions, DesinstalacionAltaCampos, DesinstalacionRetiroCampos, OperacionEquipoCampos],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page title="Nueva desinstalación" [backLink]="lista" [breadcrumbs]="migas">
      <form novalidate (submit)="onSubmit($event)">
        <app-stack gap="md">
          <app-section title="1. Cliente y servicio">
            <nv-desinstalacion-alta-campos [f]="f" />
          </app-section>
          <app-section title="2. Retiro">
            <nv-desinstalacion-retiro-campos [f]="f" [conFecha]="true" />
          </app-section>
          <app-section title="3. Técnicos">
            <app-operacion-equipo-campos [responsable]="f.responsableId" [apoyos]="f.apoyoIds" />
          </app-section>
          <app-form-actions submitLabel="Crear desinstalación" [loading]="crear.isPending()" (cancelled)="volver()" />
        </app-stack>
      </form>
    </app-page>
  `,
})
export class DesinstalacionCreatePage {
  private readonly router = inject(Router);
  private readonly history = inject(AppNavigationHistory);
  private readonly toast = inject(AppToast);
  private readonly confirm = inject(AppConfirm);
  protected readonly crear = injectCrearDesinstalacion();
  private readonly clientes = injectClientesOpciones(() => true);

  protected readonly lista = LISTA;
  protected readonly migas = [{ label: 'Desinstalaciones', link: LISTA }, { label: 'Nueva desinstalación' }];

  private readonly model = signal<DesinstalacionFormValue>({ ...DESINSTALACION_VACIA, clienteId: Number(inject(ActivatedRoute).snapshot.queryParamMap.get('clienteId')) || null });
  protected readonly f = form(this.model, (p) => desinstalacionRules(p, true));

  readonly unsaved = injectUnsavedChanges(() => this.f().dirty());

  protected volver(): void {
    this.history.back(LISTA);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.f, async () => {
      const valor = this.model();
      const cliente = this.clientes.data()?.find((c) => c.id === valor.clienteId)?.nombre;
      const ok = await confirmCreate(this.confirm, cliente ? `la desinstalación de «${cliente}»` : 'la desinstalación', {
        description: 'Solo queda registrada: el servicio no se corta hasta que se autorice.',
        confirmLabel: 'Crear desinstalación',
      });
      if (!ok) return undefined;
      let creada;
      try {
        creada = await this.crear.mutateAsync(desinstalacionNueva(valor));
      } catch (error) {
        return serverFieldErrors(this.f, error, { accesoInternetId: 'accesoId', fechaProgramada: 'fecha', requiereRetiroEquipo: 'retiraEquipo' });
      }
      this.unsaved.markSaved();
      this.toast.success('Desinstalación creada');
      await this.router.navigate([LISTA, creada.desinstalacion.id], { replaceUrl: true });
      return undefined;
    });
  }
}
