import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideImage, lucideUpload } from '@ng-icons/lucide';
import { type AppGalleryItem, type AppListItem, AppButton, AppEmptyState, AppGallery, AppItemList, AppSection, AppStack, formatDateTime } from '@nova/app';
import { EvidenciaSubida } from './evidencia-subida';
import { type Evidencia, type NuevaEvidencia, TIPO_EVIDENCIA } from './operacion.models';

const esImagen = (e: Evidencia) => !!e.media.cdnUrl && (e.media.mimeType?.startsWith('image/') ?? false);

const pie = (e: Evidencia) => [e.media.subidoPor?.nombre, formatDateTime(e.creadoEn)].filter(Boolean).join(' · ');

/** Fotos y documentos del trabajo. */
@Component({
  selector: 'app-operacion-evidencias',
  imports: [AppStack, AppSection, AppGallery, AppItemList, AppEmptyState, AppButton, EvidenciaSubida],
  providers: [provideIcons({ lucideImage, lucideUpload })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-stack gap="md">
      @if (puedeSubir()) {
        <div class="flex justify-end">
          <app-button leftIcon="lucideUpload" (click)="subiendo.set(true)">Subir evidencia</app-button>
        </div>
      }
      @if (fotos().length) {
        <app-gallery [items]="fotos()" />
      }
      @if (documentos().length) {
        <app-section title="Documentos">
          <app-item-list ariaLabel="Documentos" [items]="documentos()" [fixedHeight]="false" />
          <div class="flex flex-wrap gap-2 pt-2">
            @for (d of enlaces(); track d.id) {
              <app-button size="sm" variant="outline" (click)="abrir(d.url)">Abrir {{ d.titulo }}</app-button>
            }
          </div>
        </app-section>
      }
      @if (!evidencias().length) {
        <app-empty-state title="Sin evidencias" description="Las fotos del trabajo aparecerán aquí." icon="lucideImage" [bordered]="true" />
      }
    </app-stack>
    @if (puedeSubir()) {
      <app-evidencia-subida [subir]="subir()" [(open)]="subiendo" />
    }
  `,
})
export class OperacionEvidencias {
  /** Cada módulo sube a su propia ruta. */
  readonly subir = input.required<(evidencia: NuevaEvidencia) => Promise<unknown>>();
  readonly evidencias = input.required<readonly Evidencia[]>();
  readonly puedeSubir = input(false);

  protected readonly subiendo = signal(false);

  protected readonly fotos = computed<AppGalleryItem[]>(() =>
    this.evidencias()
      .filter(esImagen)
      .map((e) => ({ id: e.id, src: e.media.cdnUrl as string, title: e.descripcion || TIPO_EVIDENCIA[e.tipo], badge: TIPO_EVIDENCIA[e.tipo], caption: pie(e) })),
  );
  private readonly resto = computed(() => this.evidencias().filter((e) => !esImagen(e)));
  protected readonly documentos = computed<AppListItem[]>(() => this.resto().map((e) => ({ id: e.id, title: e.descripcion || TIPO_EVIDENCIA[e.tipo], subtitle: pie(e) })));
  protected readonly enlaces = computed(() => this.resto().flatMap((e) => (e.media.cdnUrl ? [{ id: e.id, url: e.media.cdnUrl, titulo: e.descripcion || TIPO_EVIDENCIA[e.tipo] }] : [])));

  protected abrir(url: string): void {
    window.open(url, '_blank', 'noopener');
  }
}
