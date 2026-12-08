import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormField, form, submit } from '@angular/forms/signals';
import { Router } from '@angular/router';
import {
  AppCombobox,
  AppConfirm,
  AppContainer,
  AppField,
  AppFormActions,
  AppNavigationHistory,
  AppPage,
  AppSection,
  AppToast,
  confirmCreate,
  injectUnsavedChanges,
  serverFieldErrors,
} from '@nova/app';
import { injectCrearMeta } from '../data-access/soporte-metas.queries';
import { MetaCampos } from '../ui/meta-campos';
import { META_VACIA, type MetaValue, errorDeMeta, metaBody, metaRules } from '../ui/meta-form';
import { injectTecnicosDeMeta } from '../ui/tecnicos';

const LISTA = '/soporte/metas';

@Component({
  selector: 'nv-meta-create-page',
  imports: [AppPage, AppContainer, AppSection, AppField, AppCombobox, AppFormActions, FormField, MetaCampos],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page title="Nueva meta" [backLink]="lista" [breadcrumbs]="migas">
      <app-container size="sm" [padded]="false">
        <form novalidate (submit)="onSubmit($event)">
          <app-section>
            <app-field label="Técnico" for="meta-tecnico" hint="Después no se puede cambiar" [field]="f.tecnicoId">
              <app-combobox
                inputId="meta-tecnico"
                placeholder="Buscar técnico…"
                [options]="tecnicos.opciones()"
                [loading]="tecnicos.isLoading()"
                [formField]="f.tecnicoId"
              />
            </app-field>
            <nv-meta-campos [f]="f" />
            <app-form-actions submitLabel="Crear meta" [loading]="crear.isPending()" (cancelled)="volver()" />
          </app-section>
        </form>
      </app-container>
    </app-page>
  `,
})
export class MetaCreatePage {
  private readonly router = inject(Router);
  private readonly history = inject(AppNavigationHistory);
  private readonly toast = inject(AppToast);
  private readonly confirm = inject(AppConfirm);
  protected readonly crear = injectCrearMeta();
  protected readonly tecnicos = injectTecnicosDeMeta();

  protected readonly lista = LISTA;
  protected readonly migas = [{ label: 'Soporte' }, { label: 'Metas de soporte', link: LISTA }, { label: 'Nueva meta' }];

  private readonly model = signal<MetaValue>(META_VACIA);
  protected readonly f = form(this.model, metaRules);
  readonly unsaved = injectUnsavedChanges(() => this.f().dirty());

  /** El guard de la ruta pregunta si hay cambios. */
  protected volver(): void {
    this.history.back(LISTA);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.f, async () => {
      const tecnico = this.tecnicos.opciones().find((t) => t.value === this.model().tecnicoId)?.label ?? 'este técnico';
      if (!(await confirmCreate(this.confirm, `la meta de ${tecnico}`, { confirmLabel: 'Crear meta' }))) return undefined;
      try {
        await this.crear.mutateAsync(metaBody(this.model()));
      } catch (error) {
        return errorDeMeta(error, this.f) ?? serverFieldErrors(this.f, error);
      }
      this.unsaved.markSaved();
      this.toast.success('Meta creada');
      await this.router.navigateByUrl(LISTA, { replaceUrl: true });
      return undefined;
    });
  }
}
