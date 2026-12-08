import { ChangeDetectionStrategy, Component, computed, effect, inject, input, model, signal, untracked } from '@angular/core';
import { AppButton, AppConfirm, AppDrawer, AppField, AppFileUpload, AppInput, AppSelect, AppToast } from '@nova/app';
import { injectSubirArchivosCliente } from '../data-access/clientes.queries';

interface Fila {
  file: File;
  titulo: string;
  descripcion: string;
}

/** Categorías que tiene sentido elegir a mano; las demás las pone el sistema (instalación, soporte…). */
const CATEGORIAS = [
  { value: 'CLIENTE_GENERAL', label: 'General' },
  { value: 'CLIENTE_CONTRATO', label: 'Contrato' },
  { value: 'OTRO', label: 'Otro' },
];

const MAX_ARCHIVOS = 10;

/** Subir fotos al cliente: una categoría para todo el envío; cada foto lleva un título (propuesto «Imagen N») y una descripción opcional. */
@Component({
  selector: 'nv-cliente-archivos-drawer',
  imports: [AppDrawer, AppField, AppFileUpload, AppSelect, AppInput, AppButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-drawer #drawer title="Subir archivos" side="right" size="form" [padded]="true" [unsaved]="filas().length > 0" [(open)]="open">
      <div class="flex flex-col gap-4">
        <app-file-upload
          [multiple]="true"
          accept="image/jpeg,image/png,image/webp"
          [maxSizeMb]="8"
          [maxFiles]="maximo"
          label="Arrastra las fotos o haz clic para elegirlas"
          [value]="archivos()"
          (valueChange)="elegidos($event)"
        />
        <p class="text-muted-foreground text-xs">Fotos JPG, PNG o WebP, hasta 8 MB cada una y {{ maximo }} por envío.</p>
        <app-field label="Categoría" for="cli-arch-categoria">
          <app-select inputId="cli-arch-categoria" [options]="categorias" [value]="categoria()" (valueChange)="categoria.set($event ?? 'CLIENTE_GENERAL')" />
        </app-field>
        @for (fila of filas(); track fila.file; let i = $index) {
          <div class="flex flex-col gap-2 rounded-lg border p-3">
            <p class="text-muted-foreground text-xs wrap-break-word">{{ fila.file.name }}</p>
            <app-field label="Título" [for]="'cli-arch-tit-' + i">
              <app-input [inputId]="'cli-arch-tit-' + i" [value]="fila.titulo" (valueChange)="cambiar(i, { titulo: $event })" />
            </app-field>
            <app-field label="Descripción (opcional)" [for]="'cli-arch-desc-' + i">
              <app-input [inputId]="'cli-arch-desc-' + i" [value]="fila.descripcion" (valueChange)="cambiar(i, { descripcion: $event })" />
            </app-field>
          </div>
        }
        <div class="flex justify-end gap-2">
          <app-button variant="outline" (click)="drawer.requestClose()">Cancelar</app-button>
          <app-button [loading]="subir.isPending()" [disabled]="!filas().length" (click)="enviar()">
            Subir {{ filas().length || '' }} {{ filas().length === 1 ? 'archivo' : 'archivos' }}
          </app-button>
        </div>
      </div>
    </app-drawer>
  `,
})
export class ClienteArchivosDrawer {
  private readonly confirm = inject(AppConfirm);
  private readonly toast = inject(AppToast);

  readonly clienteId = input.required<number>();
  /** Cuántas fotos tiene ya el cliente: el título propuesto sigue esa cuenta. */
  readonly actuales = input(0);
  readonly open = model(false);

  protected readonly subir = injectSubirArchivosCliente();
  protected readonly categorias = CATEGORIAS;
  protected readonly maximo = MAX_ARCHIVOS;
  protected readonly categoria = signal('CLIENTE_GENERAL');
  protected readonly filas = signal<Fila[]>([]);
  protected readonly archivos = computed(() => this.filas().map((f) => f.file));

  constructor() {
    // Cada apertura empieza vacía.
    effect(() => {
      if (this.open()) {
        untracked(() => {
          this.filas.set([]);
          this.categoria.set('CLIENTE_GENERAL');
        });
      }
    });
  }

  protected elegidos(files: readonly File[] | null): void {
    const previas = this.filas();
    this.filas.set((files ?? []).map((file) => previas.find((f) => f.file === file) ?? { file, titulo: `Imagen ${this.actuales() + (files ?? []).indexOf(file) + 1}`, descripcion: '' }));
  }

  protected cambiar(indice: number, cambio: Partial<Pick<Fila, 'titulo' | 'descripcion'>>): void {
    this.filas.update((filas) => filas.map((f, i) => (i === indice ? { ...f, ...cambio } : f)));
  }

  protected async enviar(): Promise<void> {
    const filas = this.filas();
    const ok = await this.confirm.ask({
      title: `¿Subir ${filas.length} ${filas.length === 1 ? 'archivo' : 'archivos'} al cliente?`,
      description: 'Quedan guardados en la ficha del cliente.',
      confirmLabel: 'Subir archivos',
    });
    if (!ok) return;
    try {
      await this.subir.mutateAsync({
        id: this.clienteId(),
        categoria: this.categoria(),
        archivos: filas.map((f) => ({ file: f.file, titulo: f.titulo.trim(), descripcion: f.descripcion.trim() })),
      });
    } catch {
      return; // el aviso ya salió solo; el formulario queda como estaba
    }
    this.toast.success(filas.length === 1 ? 'Archivo subido' : 'Archivos subidos');
    this.filas.set([]);
    this.open.set(false);
  }
}
