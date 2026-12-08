import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { form, submit } from '@angular/forms/signals';
import { ActivatedRoute, Router } from '@angular/router';
import { AppConfirm, AppFormActions, AppNavigationHistory, AppPage, AppSection, AppStack, AppToast, confirmCreate, formatMoney, injectUnsavedChanges, serverFieldErrors } from '@nova/app';
import { injectClientesOpciones } from '@nova/core/catalogs';
import { injectCrearCredito } from '../data-access/creditos.queries';
import { CreditoCampos } from '../ui/credito-campos';
import { CreditoCuotasMedida } from '../ui/credito-cuotas-medida';
import { creditoBody, creditoInicial, creditoReglas } from '../ui/credito-form';

const LISTA = '/creditos';

/** Registrar un crédito. Desde otra pantalla llega con el cliente elegido (`?clienteId=`). */
@Component({
  selector: 'nv-credito-create-page',
  imports: [AppPage, AppStack, AppSection, AppFormActions, CreditoCampos, CreditoCuotasMedida],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page title="Registrar crédito" [backLink]="lista" [breadcrumbs]="migas">
      <form novalidate (submit)="onSubmit($event)">
        <app-stack gap="md">
          <app-section title="Condiciones del crédito">
            <nv-credito-campos [f]="f" />
          </app-section>
          @if (f.frecuencia().value() === 'CUSTOM') {
            <app-section title="Cuotas a medida">
              <nv-credito-cuotas-medida [f]="f" />
            </app-section>
          }
          <app-form-actions submitLabel="Registrar crédito" [loading]="crear.isPending()" (cancelled)="volver()" />
        </app-stack>
      </form>
    </app-page>
  `,
})
export class CreditoCreatePage {
  private readonly router = inject(Router);
  private readonly history = inject(AppNavigationHistory);
  private readonly toast = inject(AppToast);
  private readonly confirm = inject(AppConfirm);
  private readonly clientes = injectClientesOpciones(() => true);
  protected readonly crear = injectCrearCredito();

  protected readonly lista = LISTA;
  protected readonly migas = [{ label: 'Créditos', link: LISTA }, { label: 'Registrar crédito' }];

  private readonly model = signal(creditoInicial(Number(inject(ActivatedRoute).snapshot.queryParamMap.get('clienteId')) || null));
  protected readonly f = form(this.model, creditoReglas);

  readonly unsaved = injectUnsavedChanges(() => this.f().dirty());

  protected volver(): void {
    this.history.back(LISTA);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.f, async () => {
      const valor = this.model();
      const cliente = this.clientes.data()?.find((c) => c.id === valor.clienteId)?.nombre;
      const ok = await confirmCreate(this.confirm, cliente ? `el crédito de «${cliente}»` : 'el crédito', {
        description: `Monto de ${formatMoney(valor.montoCapital ?? 0)}. El servidor calcula las cuotas; después no se editan.`,
        confirmLabel: 'Registrar crédito',
      });
      if (!ok) return undefined;
      let creado;
      try {
        creado = await this.crear.mutateAsync(creditoBody(valor));
      } catch (error) {
        return serverFieldErrors(this.f, error, { fechaInicio: 'fechaInicio', cuotas: 'cuotas' });
      }
      this.unsaved.markSaved();
      this.toast.success('Crédito registrado');
      await this.router.navigate([LISTA, creado.id], { replaceUrl: true });
      return undefined;
    });
  }
}
