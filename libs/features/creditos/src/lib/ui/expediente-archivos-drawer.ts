import { ChangeDetectionStrategy, Component, computed, effect, inject, input, model, signal, untracked } from '@angular/core';
import { AppButton, AppConfirm, AppDrawer, AppField, AppFileUpload, AppInput, AppSelect, AppToast } from '@nova/app';
import { LIMITES_EXPEDIENTE, TIPOS_ARCHIVO, TIPO_ARCHIVO, type TipoArchivoExpediente } from '../data-access/creditos.models';
import { injectSubirArchivos } from '../data-access/creditos.queries';

interface Fila {
  file: File;
  tipo: TipoArchivoExpediente;
  descripcion: string;
}

/** Subir fotos y documentos al expediente: cada archivo lleva su tipo. Si no hay expediente, el servidor lo crea. */
@Component({
  selector: 'nv-expediente-archivos-drawer',
  imports: [AppDrawer, AppField, AppFileUpload, AppSelect, AppInput, AppButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-drawer #drawer title="Subir archivos" side="right" size="form" [padded]="true" [unsaved]="filas().length > 0" [(open)]="open">
      <div class="flex flex-col gap-4">
        <app-file-upload
          [multiple]="true"
          accept="image/jpeg,image/png,image/webp,application/pdf"
          [maxSizeMb]="10"
          [maxFiles]="cupo()"
          label="Arrastra los archivos o haz clic para elegirlos"
          [value]="archivos()"
          (valueChange)="elegidos($event)"
        />
        <p class="text-muted-foreground text-xs">Fotos (JPG, PNG, WebP) o PDF, hasta 10 MB cada uno. Caben {{ cupo() }} más en este expediente.</p>
        @for (fila of filas(); track fila.file; let i = $index) {
          <div class="flex flex-col gap-2 rounded-lg border p-3">
            <p class="text-sm font-medium wrap-break-word">{{ fila.file.name }}</p>
            <app-field label="Tipo" [for]="'arch-tipo-' + i">
              <app-select [inputId]="'arch-tipo-' + i" [options]="tipos" [value]="fila.tipo" (valueChange)="cambiar(i, { tipo: $event ?? 'OTRO' })" />
            </app-field>
            <app-field label="Descripción (opcional)" [for]="'arch-desc-' + i">
              <app-input [inputId]="'arch-desc-' + i" [value]="fila.descripcion" (valueChange)="cambiar(i, { descripcion: $event })" />
            </app-field>
          </div>
        }
        <div class="flex justify-end gap-2">
          <app-button variant="outline" (click)="drawer.requestClose()">Cancelar</app-button>
          <app-button [loading]="subir.isPending()" [disabled]="!filas().length" (click)="enviar()">Subir {{ filas().length || '' }} {{ filas().length === 1 ? 'archivo' : 'archivos' }}</app-button>
        </div>
      </div>
    </app-drawer>
  `,
})
export class ExpedienteArchivosDrawer {
  private readonly confirm = inject(AppConfirm);
  private readonly toast = inject(AppToast);

  readonly clienteId = input.required<number>();
  /** Cuántos archivos tiene ya el expediente. */
  readonly actuales = input(0);
  readonly open = model(false);

  protected readonly subir = injectSubirArchivos(() => this.clienteId());
  protected readonly tipos = TIPOS_ARCHIVO.map((value) => ({ value, label: TIPO_ARCHIVO[value] }));
  protected readonly filas = signal<Fila[]>([]);
  protected readonly archivos = computed(() => this.filas().map((f) => f.file));
  protected readonly cupo = computed(() => Math.max(0, Math.min(LIMITES_EXPEDIENTE.archivosPorEnvio, LIMITES_EXPEDIENTE.archivosTotal - this.actuales())));

  constructor() {
    // Cada apertura empieza vacía.
    effect(() => {
      if (this.open()) untracked(() => this.filas.set([]));
    });
  }

  protected elegidos(files: readonly File[] | null): void {
    const previas = this.filas();
    this.filas.set((files ?? []).map((file) => previas.find((f) => f.file === file) ?? { file, tipo: 'OTRO', descripcion: '' }));
  }

  protected cambiar(indice: number, cambio: Partial<Pick<Fila, 'tipo' | 'descripcion'>>): void {
    this.filas.update((filas) => filas.map((f, i) => (i === indice ? { ...f, ...cambio } : f)));
  }

  protected async enviar(): Promise<void> {
    const filas = this.filas();
    const ok = await this.confirm.ask({
      title: `¿Subir ${filas.length} ${filas.length === 1 ? 'archivo' : 'archivos'} al expediente?`,
      description: 'Quedan guardados con el cliente.',
      confirmLabel: 'Subir archivos',
    });
    if (!ok) return;
    try {
      await this.subir.mutateAsync(filas.map((f) => ({ file: f.file, tipo: f.tipo, descripcion: f.descripcion.trim() })));
    } catch {
      return; // el aviso ya salió y la selección se conserva
    }
    this.toast.success('Archivos subidos');
    this.filas.set([]);
    this.open.set(false);
  }
}
