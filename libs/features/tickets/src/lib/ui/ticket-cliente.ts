import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { lucideExternalLink, lucideNavigation, lucidePhone } from '@ng-icons/lucide';
import { AppButton, AppGallery, AppInline, AppKeyValue, type AppKeyValueItem, AppMap, AppSection } from '@nova/app';
import { Authorization, CRM_PERMISSION } from '@nova/core/auth';
import type { ClienteDetalleTicket } from '@nova/core/tickets';
import { comoLlegarUrl, telefonoUrl } from '@nova/shared/util';

/** A quién se atiende: cómo llamarle, cómo llegar y las fotos de su casa o equipos. */
@Component({
  selector: 'nv-ticket-cliente',
  imports: [AppSection, AppKeyValue, AppButton, AppInline, AppMap, AppGallery],
  providers: [provideIcons({ lucideExternalLink, lucideNavigation, lucidePhone })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-w-0 flex-col gap-4' },
  template: `
    @let c = cliente();
    <app-section [title]="c.nombre">
      <app-inline gap="sm">
        @if (c.telefono) {
          <app-button size="sm" variant="outline" leftIcon="lucidePhone" (click)="llamar(c.telefono)">Llamar</app-button>
        }
        @if (rutaUrl(); as url) {
          <app-button size="sm" variant="outline" leftIcon="lucideNavigation" (click)="abrir(url)">Iniciar ruta</app-button>
        }
        @if (verFicha) {
          <app-button size="sm" variant="ghost" leftIcon="lucideExternalLink" (click)="ficha(c.id)">Ver su ficha</app-button>
        }
      </app-inline>
      <app-key-value [items]="datos()" />
      @if (c.ubicacion) {
        <app-map [latitud]="c.ubicacion.latitud" [longitud]="c.ubicacion.longitud" [title]="'Ubicación de ' + c.nombre" />
      }
    </app-section>
    @if (fotos().length) {
      <app-section title="Fotos del cliente">
        <app-gallery [items]="fotos()" />
      </app-section>
    }
  `,
})
export class TicketCliente {
  private readonly router = inject(Router);
  readonly cliente = input.required<ClienteDetalleTicket>();
  protected readonly verFicha = inject(Authorization).can(CRM_PERMISSION.CLIENTES_VER);

  protected readonly datos = computed<AppKeyValueItem[]>(() => {
    const c = this.cliente();
    return [
      { label: 'Teléfono', value: c.telefono },
      { label: 'Teléfono de referencia', value: c.telefonoReferencia },
      { label: 'Dirección', value: c.direccion, wide: true },
      { label: 'Sector', value: c.sector?.nombre },
      { label: 'Municipio y departamento', value: [c.municipio, c.departamento].filter(Boolean).join(', ') },
      { label: 'Observaciones', value: c.observaciones, wide: true },
    ];
  });
  protected readonly fotos = computed(() =>
    this.cliente().archivos.map((a, i) => ({ id: a.id, src: a.url, title: a.titulo || `Foto ${i + 1}`, caption: a.descripcion ?? undefined })),
  );
  protected readonly rutaUrl = computed(() => {
    const u = this.cliente().ubicacion;
    return u ? comoLlegarUrl(u) : null;
  });

  protected llamar(telefono: string): void {
    window.open(telefonoUrl(telefono), '_self');
  }

  protected abrir(url: string): void {
    window.open(url, '_blank', 'noopener');
  }

  protected ficha(id: number): void {
    void this.router.navigate(['/clientes', id]);
  }
}
