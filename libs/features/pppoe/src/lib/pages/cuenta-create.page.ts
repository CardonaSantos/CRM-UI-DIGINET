import { ChangeDetectionStrategy, Component, inject, viewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AppNavigationHistory, AppPage, AppPageTabs, AppSegmented, injectUnsavedChanges, injectUrlTab } from '@nova/app';
import { AltaAdopcion } from '../ui/alta-adopcion';
import { AltaNueva } from '../ui/alta-nueva';

const LISTA = '/pppoe/cuentas';
const MODOS = ['nueva', 'adoptar'] as const;

/** Dar de alta una cuenta fuera de una instalación: generarla o traer una que ya está en el router. */
@Component({
  selector: 'nv-cuenta-create-page',
  imports: [AppPage, AppPageTabs, AppSegmented, AltaNueva, AltaAdopcion],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page title="Nueva cuenta PPPoE" backLink="/pppoe/cuentas" [breadcrumbs]="migas">
      <app-segmented appPageTabs ariaLabel="Cómo se da de alta" [options]="opciones" [value]="modo.value()" (valueChange)="modo.set($event)" />
      <div class="mx-auto w-full max-w-2xl">
        <!-- Los dos siguen montados: cambiar de vista no borra lo escrito. -->
        <div [hidden]="modo.value() !== 'nueva'">
          <nv-alta-nueva [clienteInicial]="clienteInicial" (creada)="abrir($event)" (cancelar)="volver()" />
        </div>
        <div [hidden]="modo.value() !== 'adoptar'">
          <nv-alta-adopcion [clienteInicial]="clienteInicial" (creada)="abrir($event)" (cancelar)="volver()" />
        </div>
      </div>
    </app-page>
  `,
})
export class CuentaCreatePage {
  private readonly router = inject(Router);
  private readonly history = inject(AppNavigationHistory);

  protected readonly clienteInicial = Number(inject(ActivatedRoute).snapshot.queryParamMap.get('clienteId')) || null;
  protected readonly modo = injectUrlTab(MODOS);
  protected readonly migas = [{ label: 'PPPoE' }, { label: 'Cuentas', link: LISTA }, { label: 'Nueva' }];
  protected readonly opciones = [
    { value: 'nueva' as const, label: 'Cuenta nueva' },
    { value: 'adoptar' as const, label: 'Ya existe en el router' },
  ];

  private readonly nueva = viewChild(AltaNueva);
  private readonly adopcion = viewChild(AltaAdopcion);
  readonly unsaved = injectUnsavedChanges(() => !!(this.nueva()?.f().dirty() || this.adopcion()?.f().dirty()));

  protected volver(): void {
    this.history.back(LISTA);
  }

  protected abrir(cuentaId: number): void {
    this.unsaved.markSaved();
    void this.router.navigate([LISTA, cuentaId], { replaceUrl: true });
  }
}
