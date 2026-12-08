import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { lucideFileText, lucidePencil, lucideTrash2, lucideUpload } from '@ng-icons/lucide';
import {
  AppButton,
  AppConfirm,
  AppDataReady,
  AppDataState,
  AppEmptyState,
  AppGallery,
  type AppGalleryItem,
  AppKeyValue,
  type AppKeyValueItem,
  AppSection,
  AppToast,
  AppItemList,
  type AppListItem,
  formatDate,
} from '@nova/app';
import { Authorization, CRM_PERMISSION } from '@nova/core/auth';
import { type ArchivoExpediente, type Expediente, TIPO_ARCHIVO } from '../data-access/creditos.models';
import { injectExpediente, injectQuitarArchivo, injectQuitarExpediente } from '../data-access/creditos.queries';
import { ExpedienteArchivosDrawer } from './expediente-archivos-drawer';

const esImagen = (a: ArchivoExpediente) => a.mimeType.startsWith('image/');
const tamano = (bytes: number) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`);

/** Pestaña del expediente del cliente: datos, referencias y archivos. Se pide al abrirla. */
@Component({
  selector: 'nv-expediente-cliente',
  imports: [AppDataState, AppDataReady, AppSection, AppKeyValue, AppGallery, AppItemList, AppButton, AppEmptyState, ExpedienteArchivosDrawer],
  providers: [provideIcons({ lucideFileText, lucidePencil, lucideTrash2, lucideUpload })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
  template: `
    <app-data-state [query]="q" loadingShape="block" [loadingLines]="4">
      <ng-template appDataReady>
        <div class="flex flex-col gap-4">
          <div class="flex flex-wrap justify-end gap-2">
            <app-button variant="outline" leftIcon="lucideUpload" (click)="subiendo.set(true)">Subir archivos</app-button>
            <app-button variant="outline" leftIcon="lucidePencil" (click)="editar()">{{ expediente() ? 'Editar datos' : 'Crear expediente' }}</app-button>
            @if (puedeQuitar && expediente()) {
              <app-button variant="danger" leftIcon="lucideTrash2" [loading]="quitarTodo.isPending()" (click)="eliminar()">Eliminar expediente</app-button>
            }
          </div>
          @if (expediente(); as e) {
            <app-section title="Situación económica"><app-key-value [items]="datos()" /></app-section>
            <app-section title="Referencias">
              @if (referencias().length) {
                <app-item-list ariaLabel="Referencias del cliente" [items]="referencias()" [fixedHeight]="false" />
              } @else {
                <p class="text-muted-foreground text-sm">Sin referencias.</p>
              }
            </app-section>
            <app-section [title]="'Archivos (' + e.archivos.length + ')'">
              @if (imagenes().length) {
                <app-gallery [items]="imagenes()" [removable]="puedeQuitar" (removed)="quitarImagen($event)" />
              }
              @if (documentos().length) {
                <app-item-list ariaLabel="Documentos PDF" [items]="documentos()" [fixedHeight]="false" />
              }
              @if (!e.archivos.length) {
                <p class="text-muted-foreground text-sm">Todavía no hay archivos: sube el DPI, fotos de la casa o del negocio.</p>
              }
            </app-section>
          } @else {
            <app-empty-state title="Todavía no tiene expediente" description="Anota sus ingresos, referencias y sube su documentación." icon="lucideFileText" [bordered]="true" />
          }
        </div>
        <nv-expediente-archivos-drawer [clienteId]="clienteId()" [actuales]="expediente()?.archivos?.length ?? 0" [(open)]="subiendo" />
      </ng-template>
    </app-data-state>
  `,
})
export class ExpedienteCliente {
  private readonly router = inject(Router);
  private readonly confirm = inject(AppConfirm);
  private readonly toast = inject(AppToast);

  readonly clienteId = input.required<number>();
  /** Solo se pide cuando la pestaña está abierta. */
  readonly activa = input(true);

  protected readonly q = injectExpediente(
    () => this.clienteId(),
    () => this.activa(),
  );
  private readonly quitarArchivo = injectQuitarArchivo(() => this.clienteId());
  protected readonly quitarTodo = injectQuitarExpediente(() => this.clienteId());
  protected readonly puedeQuitar = inject(Authorization).can(CRM_PERMISSION.CREDITOS_EXPEDIENTE_QUITAR);
  protected readonly subiendo = signal(false);

  protected readonly expediente = computed<Expediente | null>(() => this.q.data()?.expediente ?? null);
  protected readonly datos = computed<AppKeyValueItem[]>(() => {
    const e = this.expediente();
    if (!e) return [];
    return [
      { label: 'Fuente de ingresos', value: e.fuenteIngresos, wide: true },
      { label: '¿Tiene deudas?', value: e.tieneDeudas === null ? null : e.tieneDeudas ? 'Sí' : 'No' },
      { label: 'Detalle de las deudas', value: e.detalleDeudas, wide: true },
      { label: 'Actualizado', value: e.actualizadoEn, kind: 'datetime' },
    ];
  });
  protected readonly referencias = computed<AppListItem[]>(() =>
    (this.expediente()?.referencias ?? []).map((r) => ({ id: r.id, title: r.nombre, subtitle: r.relacion, value: r.telefono })),
  );
  protected readonly imagenes = computed<AppGalleryItem[]>(() =>
    (this.expediente()?.archivos ?? []).filter(esImagen).map((a) => ({ id: a.id, src: a.url, title: a.descripcion || TIPO_ARCHIVO[a.tipo], badge: TIPO_ARCHIVO[a.tipo], caption: `Subido el ${formatDate(a.creadoEn)}` })),
  );
  protected readonly documentos = computed<AppListItem[]>(() =>
    (this.expediente()?.archivos ?? []).filter((a) => !esImagen(a)).map((a) => ({ id: a.id, title: a.descripcion || `${TIPO_ARCHIVO[a.tipo]} (PDF)`, subtitle: `Subido el ${formatDate(a.creadoEn)}`, value: tamano(a.size), badge: { label: TIPO_ARCHIVO[a.tipo], tone: 'neutral' as const } })),
  );

  protected editar(): void {
    void this.router.navigate(['/creditos/expediente', this.clienteId()]);
  }

  protected async quitarImagen(item: AppGalleryItem): Promise<void> {
    const seguro = await this.confirm.ask({
      title: '¿Quitar este archivo del expediente?',
      description: `${item.title}. No se puede recuperar.`,
      confirmLabel: 'Quitar archivo',
      tone: 'danger',
    });
    if (!seguro) return;
    try {
      await this.quitarArchivo.mutateAsync(Number(item.id));
    } catch {
      return; // el aviso ya salió
    }
    this.toast.success('Archivo quitado');
  }

  protected async eliminar(): Promise<void> {
    const seguro = await this.confirm.ask({
      title: '¿Eliminar todo el expediente?',
      description: 'Se borran sus datos, referencias y archivos. No se puede recuperar.',
      confirmLabel: 'Eliminar expediente',
      tone: 'danger',
    });
    if (!seguro) return;
    try {
      await this.quitarTodo.mutateAsync();
    } catch {
      return;
    }
    this.toast.success('Expediente eliminado');
  }
}
