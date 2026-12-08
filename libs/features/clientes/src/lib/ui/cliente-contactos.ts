import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucidePencil, lucidePlus, lucideTrash2 } from '@ng-icons/lucide';
import { AppBadge, AppButton, AppConfirm, AppEmptyState, AppIconButton } from '@nova/app';
import { type ContactoDatos, MAX_CONTACTOS, RELACION_CONTACTO } from '../data-access/clientes.models';
import { ContactoDialog } from './contacto-dialog';

/** Un contacto de la lista: con `id` del servidor al editar, o uno local mientras el cliente aún no existe. */
export type ContactoItem = ContactoDatos & { id: number };

/**
 * Contactos adicionales al teléfono principal y a la referencia. La lista solo se pinta: qué pasa al agregar,
 * editar o quitar (anotar en el alta, o llamar al servidor al editar) lo deciden las funciones que recibe.
 */
@Component({
  selector: 'nv-cliente-contactos',
  imports: [AppButton, AppIconButton, AppBadge, AppEmptyState, ContactoDialog],
  providers: [provideIcons({ lucidePlus, lucidePencil, lucideTrash2 })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-3' },
  template: `
    @for (c of contactos(); track c.id) {
      <div class="flex flex-wrap items-center gap-3 rounded-lg border p-3">
        <div class="flex min-w-0 flex-1 flex-col gap-0.5">
          <div class="flex flex-wrap items-center gap-2">
            <span class="font-medium">{{ c.nombre }}</span>
            <app-badge>{{ relacion[c.relacion] }}</app-badge>
            @if (c.whatsapp) {
              <app-badge tone="success">WhatsApp</app-badge>
            }
          </div>
          <span class="text-muted-foreground text-sm tabular-nums">{{ c.telefono }}</span>
          @if (c.nota) {
            <span class="text-muted-foreground text-sm">{{ c.nota }}</span>
          }
        </div>
        <app-icon-button icon="lucidePencil" label="Editar contacto" (click)="abrir(c)" />
        <app-icon-button icon="lucideTrash2" label="Quitar contacto" (click)="confirmarQuitar(c)" />
      </div>
    } @empty {
      <app-empty-state title="Sin contactos adicionales" description="Suma a quien más se pueda llamar si el titular no contesta." />
    }
    <div class="flex items-center justify-between gap-2">
      <span class="text-muted-foreground text-sm">{{ contactos().length }} de {{ max }}</span>
      <app-button variant="outline" leftIcon="lucidePlus" [disabled]="lleno()" (click)="abrir(null)">Agregar contacto</app-button>
    </div>
    <nv-contacto-dialog [(open)]="abierto" [contacto]="editando()" [guardar]="guardarContacto" />
  `,
})
export class ClienteContactos {
  private readonly confirm = inject(AppConfirm);

  readonly contactos = input.required<readonly ContactoItem[]>();
  readonly agregar = input.required<(datos: ContactoDatos) => Promise<void>>();
  readonly editar = input.required<(contacto: ContactoItem, datos: ContactoDatos) => Promise<void>>();
  readonly quitar = input.required<(contacto: ContactoItem) => Promise<void>>();

  protected readonly max = MAX_CONTACTOS;
  protected readonly relacion = RELACION_CONTACTO;
  protected readonly lleno = computed(() => this.contactos().length >= MAX_CONTACTOS);
  protected readonly abierto = signal(false);
  protected readonly editando = signal<ContactoItem | null>(null);

  protected abrir(contacto: ContactoItem | null): void {
    this.editando.set(contacto);
    this.abierto.set(true);
  }

  protected readonly guardarContacto = (datos: ContactoDatos): Promise<void> => {
    const contacto = this.editando();
    return contacto ? this.editar()(contacto, datos) : this.agregar()(datos);
  };

  protected async confirmarQuitar(contacto: ContactoItem): Promise<void> {
    const ok = await this.confirm.ask({
      title: `¿Quitar a ${contacto.nombre}?`,
      description: 'Deja de aparecer entre los contactos del cliente.',
      confirmLabel: 'Quitar contacto',
      tone: 'danger',
    });
    if (ok) await this.quitar()(contacto).catch(() => undefined); // El toast con el motivo ya salió.
  }
}
