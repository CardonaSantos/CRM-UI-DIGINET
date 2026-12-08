import { ChangeDetectionStrategy, Component, computed, inject, input, model, signal } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideSend } from '@ng-icons/lucide';
import {
  AppActivityFeed,
  AppButton,
  AppConfirm,
  AppDataReady,
  AppDataState,
  AppField,
  AppFileUpload,
  AppInline,
  AppSection,
  AppTextarea,
  AppToast,
  confirmSave,
} from '@nova/app';
import {
  ICONOS_ACTIVIDAD,
  injectComentarTicket,
  injectEditarComentario,
  injectEliminarComentario,
  injectQuitarImagen,
  injectTicketActividad,
  lineasActividad,
} from '@nova/core/tickets';

/** Lo que se está escribiendo. Lo guarda la página: cambiar de pestaña no lo borra. */
export interface Borrador {
  texto: string;
  imagenes: File[];
}

export const BORRADOR_VACIO: Borrador = { texto: '', imagenes: [] };

/** La conversación del ticket: cambios y comentarios, y abajo dónde escribir. */
@Component({
  selector: 'nv-ticket-actividad',
  imports: [AppSection, AppDataState, AppDataReady, AppActivityFeed, AppButton, AppInline, AppField, AppTextarea, AppFileUpload],
  providers: [provideIcons({ ...ICONOS_ACTIVIDAD, lucideSend })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-w-0 flex-col gap-4' },
  template: `
    <app-data-state [query]="actividad" loadingShape="block" [empty]="!lineas().length" emptyTitle="Sin actividad todavía">
      <ng-template appDataReady>
        <div class="flex flex-col gap-3">
          @if (actividad.hasNextPage()) {
            <app-button class="self-center" variant="ghost" size="sm" [loading]="actividad.isFetchingNextPage()" (click)="actividad.fetchNextPage()">
              Ver anteriores
            </app-button>
          }
          <app-activity-feed
            [items]="lineas()"
            [(editing)]="editando"
            [busy]="editar.isPending()"
            (saved)="guardar($event)"
            (removed)="eliminar($event)"
            (imageRemoved)="quitar($event)"
          />
        </div>
      </ng-template>
    </app-data-state>

    <app-section>
      <form class="flex flex-col gap-3" novalidate (submit)="enviar($event)">
        <app-field label="Nuevo comentario" for="ticket-comentario">
          <app-textarea
            inputId="ticket-comentario"
            placeholder="Qué encontraste, qué hiciste, qué falta…"
            [rows]="3"
            [maxLength]="2000"
            [value]="borrador().texto"
            (valueChange)="escribir({ texto: $event })"
          />
        </app-field>
        <app-file-upload
          label="Adjuntar fotos"
          accept="image/jpeg,image/png,image/webp"
          [compact]="true"
          [multiple]="true"
          [maxFiles]="5"
          [maxSizeMb]="8"
          [value]="borrador().imagenes"
          (valueChange)="escribir({ imagenes: $event })"
        />
        <app-inline justify="end">
          <app-button type="submit" leftIcon="lucideSend" [loading]="comentar.isPending()" [disabled]="vacio()">Comentar</app-button>
        </app-inline>
      </form>
    </app-section>
  `,
})
export class TicketActividad {
  readonly ticketId = input.required<number>();
  readonly borrador = model.required<Borrador>();

  private readonly confirm = inject(AppConfirm);
  private readonly toast = inject(AppToast);
  protected readonly actividad = injectTicketActividad(() => this.ticketId());
  protected readonly comentar = injectComentarTicket();
  protected readonly editar = injectEditarComentario();
  private readonly borrar = injectEliminarComentario();
  private readonly quitarImagen = injectQuitarImagen();

  protected readonly lineas = computed(() => lineasActividad(this.actividad.data()?.lineas ?? []));
  protected readonly editando = signal<number | null>(null);
  protected readonly vacio = computed(() => !this.borrador().texto.trim() && !this.borrador().imagenes.length);

  protected escribir(cambio: Partial<Borrador>): void {
    this.borrador.update((b) => ({ ...b, ...cambio }));
  }

  /** Enviar un comentario nuevo no pide confirmación (decidido el 2-dic). Si falla, lo escrito se conserva. */
  protected enviar(event: Event): void {
    event.preventDefault();
    if (this.vacio() || this.comentar.isPending()) return;
    const { texto, imagenes } = this.borrador();
    this.comentar.mutate({ id: this.ticketId(), texto: texto.trim(), imagenes }, { onSuccess: () => this.borrador.set(BORRADOR_VACIO) });
  }

  protected async guardar({ id, text }: { id: number; text: string }): Promise<void> {
    if (!(await confirmSave(this.confirm, 'del comentario', { description: 'Quedará marcado como editado.' }))) return;
    this.editar.mutate(
      { id: this.ticketId(), comentarioId: id, texto: text },
      {
        onSuccess: () => {
          this.editando.set(null);
          this.toast.success('Comentario guardado');
        },
      },
    );
  }

  protected async eliminar(comentarioId: number): Promise<void> {
    const ok = await this.confirm.ask({ title: '¿Eliminar el comentario?', description: 'Se borran su texto y sus fotos.', confirmLabel: 'Eliminar', tone: 'danger' });
    if (ok) this.borrar.mutate({ id: this.ticketId(), comentarioId }, { onSuccess: () => this.toast.success('Comentario eliminado') });
  }

  protected async quitar({ id, imageId }: { id: number; imageId: number }): Promise<void> {
    if (!(await this.confirm.ask({ title: '¿Quitar la imagen?', confirmLabel: 'Quitar imagen', tone: 'danger' }))) return;
    this.quitarImagen.mutate({ id: this.ticketId(), comentarioId: id, imagenId: imageId }, { onSuccess: () => this.toast.success('Imagen quitada') });
  }
}
