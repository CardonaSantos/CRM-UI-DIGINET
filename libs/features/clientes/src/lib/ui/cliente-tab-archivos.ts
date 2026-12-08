import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideImage, lucideUpload } from '@ng-icons/lucide';
import { AppButton, AppConfirm, AppEmptyState, AppGallery, AppToast, type AppGalleryItem } from '@nova/app';
import { CATEGORIA_IMAGEN, type ClienteFicha } from '../data-access/clientes.models';
import { injectQuitarArchivoCliente } from '../data-access/clientes.queries';
import { ClienteArchivosDrawer } from './cliente-archivos-drawer';

/**
 * Pestaña «Archivos»: las fotos del cliente en miniaturas; al pulsar una se ve grande.
 * Con permiso de editar se pueden subir y quitar.
 */
@Component({
  selector: 'nv-cliente-tab-archivos',
  imports: [AppGallery, AppEmptyState, AppButton, ClienteArchivosDrawer],
  providers: [provideIcons({ lucideImage, lucideUpload })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (items().length) {
      <div class="flex flex-col gap-3">
        <div class="flex items-center justify-between gap-2">
          <p class="text-muted-foreground text-sm">{{ items().length }} {{ items().length === 1 ? 'archivo' : 'archivos' }}</p>
          @if (puedeEditar()) {
            <app-button variant="outline" leftIcon="lucideUpload" (click)="subiendo.set(true)">Subir archivos</app-button>
          }
        </div>
        <app-gallery [items]="items()" [removable]="puedeEditar()" (removed)="quitar($event)" />
      </div>
    } @else {
      <app-empty-state
        title="Sin archivos"
        description="Las fotos de la instalación y los documentos del cliente aparecerán aquí."
        icon="lucideImage"
        [bordered]="true"
      >
        @if (puedeEditar()) {
          <app-button appEmptyActions leftIcon="lucideUpload" (click)="subiendo.set(true)">Subir archivos</app-button>
        }
      </app-empty-state>
    }
    @if (puedeEditar()) {
      <nv-cliente-archivos-drawer [clienteId]="cliente().id" [actuales]="cliente().imagenes.length" [(open)]="subiendo" />
    }
  `,
})
export class ClienteTabArchivos {
  private readonly confirm = inject(AppConfirm);
  private readonly toast = inject(AppToast);
  private readonly quitarArchivo = injectQuitarArchivoCliente();

  readonly cliente = input.required<ClienteFicha>();
  /** Permiso de editar y cliente no eliminado: quien lo usa ya lo decidió. */
  readonly puedeEditar = input(false);

  protected readonly subiendo = signal(false);

  protected readonly items = computed<AppGalleryItem[]>(() =>
    this.cliente()
      .imagenes.filter((i) => !!i.cdnUrl)
      .map((i) => ({
        id: i.id,
        src: i.cdnUrl,
        title: i.titulo || i.etiqueta || `Imagen ${i.id}`,
        badge: CATEGORIA_IMAGEN[i.categoria] ?? i.categoria,
        caption: i.descripcion || undefined,
      })),
  );

  protected async quitar(item: AppGalleryItem): Promise<void> {
    const seguro = await this.confirm.ask({
      title: '¿Quitar este archivo del cliente?',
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
}
