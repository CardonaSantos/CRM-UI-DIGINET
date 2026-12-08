import { ChangeDetectionStrategy, Component, computed, inject, input, numberAttribute } from '@angular/core';
import { Router } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { lucideFilePlus, lucidePrinter, lucideTrash2 } from '@ng-icons/lucide';
import {
  AppAlert,
  AppConfirm,
  AppDataReady,
  AppDataState,
  AppEmptyState,
  AppField,
  AppPage,
  type AppPageAction,
  AppPageTabs,
  AppPrintSheet,
  AppSegmented,
  AppSelect,
  AppToast,
  formatDate,
  injectUrlState,
  injectUrlTab,
  urlId,
} from '@nova/app';
import { Authorization, CRM_PERMISSION } from '@nova/core/auth';
import { TIPO_PLANTILLA } from '../data-access/creditos.models';
import { injectContratoCredito, injectDocumentoCredito, injectGuardarContrato, injectPlantillasLegales, injectQuitarContrato } from '../data-access/creditos.queries';
import { DocumentoTexto } from '../ui/documento-texto';

const VISTAS = ['documento', 'guardado'] as const;

/** Un documento del crédito armado con una plantilla: se imprime desde el navegador y, si es contrato, se puede guardar. */
@Component({
  selector: 'nv-documento-credito-page',
  imports: [AppPage, AppPageTabs, AppSegmented, AppField, AppSelect, AppAlert, AppEmptyState, AppDataState, AppDataReady, AppPrintSheet, DocumentoTexto],
  providers: [provideIcons({ lucideFilePlus, lucidePrinter, lucideTrash2 })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page [title]="'Documento · Crédito #' + id()" [backLink]="ficha()" [breadcrumbs]="migas()" [actions]="acciones()">
      @if (guardado()) {
        <app-segmented appPageTabs ariaLabel="Qué ver" [options]="vistas" [value]="vista.value()" (valueChange)="vista.set($event)" />
      }
      <div class="mx-auto flex w-full max-w-3xl flex-col gap-4">
        @if (vista.value() === 'guardado' && guardado(); as contrato) {
          <app-alert class="print:hidden" tone="info">
            Contrato guardado el {{ fecha(contrato.creadoEn) }} (versión {{ contrato.version }}).
            {{ contrato.firmadoEn ? 'Firmado el ' + fecha(contrato.firmadoEn) + '.' : 'Todavía sin firma registrada.' }}
          </app-alert>
          <app-print-sheet><nv-documento-texto [texto]="contrato.contenido" /></app-print-sheet>
        } @else {
          <app-data-state [query]="plantillas" loadingShape="block">
            <ng-template appDataReady>
              @if (opciones().length) {
                <app-field class="print:hidden" label="Plantilla" for="doc-plantilla">
                  <app-select inputId="doc-plantilla" placeholder="Elige una plantilla" [options]="opciones()" [value]="elegida()" (valueChange)="elegir($event)" />
                </app-field>
              } @else {
                <app-empty-state icon="lucideFilePlus" title="No hay plantillas activas" description="Pide a un administrador que cree o active una." />
              }
            </ng-template>
          </app-data-state>
          @if (elegida() !== null) {
            <app-data-state [query]="documento" loadingShape="block" [loadingLines]="10">
              <ng-template appDataReady let-d>
                @if (d.sinResolver.length) {
                  <app-alert class="print:hidden" tone="warning" title="Revisa antes de imprimir">
                    Estas variables no tienen dato y salen vacías: {{ d.sinResolver.join(', ') }}.
                  </app-alert>
                }
                <app-print-sheet><nv-documento-texto [texto]="d.texto" /></app-print-sheet>
              </ng-template>
            </app-data-state>
          }
        }
      </div>
    </app-page>
  `,
})
export class DocumentoCreditoPage {
  private readonly router = inject(Router);
  private readonly confirm = inject(AppConfirm);
  private readonly toast = inject(AppToast);
  protected readonly puedeContrato = inject(Authorization).can(CRM_PERMISSION.CREDITOS_CONTRATO_GESTIONAR);

  /** `:id` de la ruta. */
  readonly id = input.required({ transform: numberAttribute });

  private readonly url = injectUrlState({ plantilla: urlId() });
  protected readonly vista = injectUrlTab(VISTAS, 'vista');
  protected readonly vistas = [
    { value: 'documento' as const, label: 'Armar con plantilla' },
    { value: 'guardado' as const, label: 'Contrato guardado' },
  ];
  protected readonly fecha = formatDate;

  protected readonly plantillas = injectPlantillasLegales(() => ({ activa: true, limit: 100 }));
  private readonly lista = computed(() => this.plantillas.data()?.data ?? []);
  protected readonly opciones = computed(() => this.lista().map((p) => ({ value: p.id, label: `${p.nombre} · ${TIPO_PLANTILLA[p.tipo]} · v${p.version}` })));
  /** Con una sola plantilla no hay nada que elegir. */
  protected readonly elegida = computed(() => this.url.value().plantilla ?? (this.opciones().length === 1 ? this.opciones()[0].value : null));
  protected readonly documento = injectDocumentoCredito(() => this.id(), () => this.elegida());

  private readonly contrato = injectContratoCredito(() => this.id());
  private readonly guardarContrato = injectGuardarContrato(() => this.id());
  private readonly quitarContrato = injectQuitarContrato(() => this.id());
  protected readonly guardado = computed(() => this.contrato.data()?.contrato ?? null);

  protected readonly ficha = computed(() => `/creditos/${this.id()}`);
  protected readonly migas = computed(() => [{ label: 'Créditos', link: '/creditos' }, { label: `#${this.id()}`, link: this.ficha() }, { label: 'Documento' }]);

  protected readonly acciones = computed<readonly AppPageAction[]>(() => {
    const plantilla = this.lista().find((p) => p.id === this.elegida());
    const viendoGuardado = this.vista.value() === 'guardado' && !!this.guardado();
    const puedeImprimir = viendoGuardado || !!this.documento.data();
    return [
      { label: 'Imprimir', icon: 'lucidePrinter', primary: true, disabled: !puedeImprimir, run: () => window.print() },
      {
        label: 'Guardar como contrato',
        icon: 'lucideFilePlus',
        variant: 'outline',
        hidden: !this.puedeContrato || viendoGuardado || !!this.guardado() || plantilla?.tipo !== 'CONTRATO',
        disabled: !this.documento.data(),
        run: () => void this.guardar(),
      },
      { label: 'Quitar contrato guardado', icon: 'lucideTrash2', variant: 'danger', tone: 'danger', hidden: !this.puedeContrato || !this.guardado(), run: () => void this.quitar() },
    ];
  });

  protected elegir(plantilla: number | null): void {
    this.url.patch({ plantilla });
  }

  private async guardar(): Promise<void> {
    const plantilla = this.elegida();
    if (plantilla === null) return;
    const seguro = await this.confirm.ask({
      title: '¿Guardar este texto como el contrato del crédito?',
      description: 'Queda guardado tal como se ve ahora; cambiar la plantilla después no lo modifica. Solo se guarda un contrato por crédito.',
      confirmLabel: 'Guardar contrato',
    });
    if (!seguro) return;
    try {
      await this.guardarContrato.mutateAsync(plantilla);
    } catch {
      return; // el aviso ya salió
    }
    this.toast.success('Contrato guardado');
    this.vista.set('guardado');
  }

  private async quitar(): Promise<void> {
    const seguro = await this.confirm.ask({
      title: '¿Quitar el contrato guardado?',
      description: 'Se borra el texto guardado. Podrás volver a armarlo con una plantilla.',
      confirmLabel: 'Quitar contrato',
      tone: 'danger',
    });
    if (!seguro) return;
    try {
      await this.quitarContrato.mutateAsync();
    } catch {
      return;
    }
    this.toast.success('Contrato quitado');
    this.vista.set('documento');
  }
}
