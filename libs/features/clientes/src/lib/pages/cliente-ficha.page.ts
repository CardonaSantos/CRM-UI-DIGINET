import { ChangeDetectionStrategy, Component, computed, inject, input, numberAttribute, signal } from '@angular/core';
import { Router } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { lucideBanknote, lucideHardHat, lucideHistory, lucideImage, lucideLifeBuoy, lucideMessageCircle, lucidePencil, lucideReceipt, lucideScissors, lucideTrash2, lucideUnplug, lucideUser, lucideWifi } from '@ng-icons/lucide';
import {
  AppAlert,
  AppDataReady,
  AppDataState,
  AppDetailLayout,
  AppPage,
  type AppPageAction,
  AppStack,
  AppTab,
  type AppTabItem,
  AppToast,
  formatDate,
  injectUrlTab,
} from '@nova/app';
import { AuthStore, Authorization, CRM_PERMISSION, RolUsuario } from '@nova/core/auth';
import { type ClienteFicha, TICKET_ACTIVO } from '../data-access/clientes.models';
import { injectClienteFicha, injectGenerarFacturas } from '../data-access/clientes.queries';
import { injectClienteAcciones } from '../ui/cliente-acciones';
import { nombreFicha } from '../ui/cliente-ficha-datos';
import { ClienteFichaResumen } from '../ui/cliente-ficha-resumen';
import { ClienteTabArchivos } from '../ui/cliente-tab-archivos';
import { ClienteTabComunicaciones } from '../ui/cliente-tab-comunicaciones';
import { ClienteTabFacturas } from '../ui/cliente-tab-facturas';
import { ClienteTabHistorial } from '../ui/cliente-tab-historial';
import { ClienteTabRed } from '../ui/cliente-tab-red';
import { ClienteTabResumen } from '../ui/cliente-tab-resumen';
import { ClienteTabTickets } from '../ui/cliente-tab-tickets';
import { FacturaDialog, type FacturaDatos } from '../ui/factura-dialog';

const LISTA = '/clientes';
const PESTANAS = ['resumen', 'facturas', 'tickets', 'red', 'archivos', 'historial', 'comunicaciones'] as const;

/** Ficha del cliente: su resumen siempre a la vista y, en pestañas, el detalle. */
@Component({
  selector: 'nv-cliente-ficha-page',
  imports: [
    AppPage,
    AppStack,
    AppAlert,
    AppDataState,
    AppDataReady,
    AppDetailLayout,
    AppTab,
    ClienteFichaResumen,
    ClienteTabResumen,
    ClienteTabRed,
    ClienteTabFacturas,
    ClienteTabTickets,
    ClienteTabArchivos,
    ClienteTabHistorial,
    ClienteTabComunicaciones,
    FacturaDialog,
  ],
  providers: [provideIcons({
      lucideBanknote,
      lucideHardHat,
      lucideUnplug,
      lucideHistory,
      lucideImage,
      lucideLifeBuoy,
      lucideMessageCircle,
      lucidePencil,
      lucideReceipt,
      lucideScissors,
      lucideTrash2,
      lucideUser,
      lucideWifi,
    })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page [title]="titulo()" [backLink]="lista" [breadcrumbs]="migas()" [actions]="acciones()">
      <app-data-state [query]="ficha" loadingShape="block" [loadingLines]="6">
        <ng-template appDataReady let-c>
          <app-stack gap="md">
            @if (c.eliminadoEn) {
              <app-alert tone="danger">Este cliente fue eliminado el {{ fecha(c.eliminadoEn) }}. Solo se puede consultar.</app-alert>
            }
            @if (c.exclusionCorte.excluido) {
              <app-alert tone="warning">
                Excluido del corte por mora{{ c.exclusionCorte.motivo ? ': ' + c.exclusionCorte.motivo : '.' }}
              </app-alert>
            }
            <app-detail-layout [tabs]="pestanas(c)" [tab]="tab.value()" (tabChange)="tab.set($event)" ariaLabel="Secciones del cliente">
              <nv-cliente-ficha-resumen appDetailSummary [cliente]="c" />
              <ng-template appTab="resumen"><nv-cliente-tab-resumen [cliente]="c" /></ng-template>
              <ng-template appTab="facturas"><nv-cliente-tab-facturas [cliente]="c" /></ng-template>
              <ng-template appTab="tickets"><nv-cliente-tab-tickets [cliente]="c" /></ng-template>
              <ng-template appTab="red">
                <nv-cliente-tab-red [cliente]="c" />
              </ng-template>
              <ng-template appTab="archivos"><nv-cliente-tab-archivos [cliente]="c" [puedeEditar]="puedeEditar() && !c.eliminadoEn" /></ng-template>
              <ng-template appTab="historial"><nv-cliente-tab-historial [clienteId]="id()" /></ng-template>
              <ng-template appTab="comunicaciones"><nv-cliente-tab-comunicaciones [clienteId]="id()" /></ng-template>
            </app-detail-layout>
          </app-stack>
          <nv-factura-dialog [(open)]="facturaAbierta" [generar]="generarFacturas" />
        </ng-template>
      </app-data-state>
    </app-page>
  `,
})
export class ClienteFichaPage {
  private readonly router = inject(Router);
  private readonly toast = inject(AppToast);
  private readonly accionesCliente = injectClienteAcciones();
  private readonly generar = injectGenerarFacturas();
  protected readonly puedeEditar = signal(inject(Authorization).can(CRM_PERMISSION.CLIENTES_EDITAR));
  private readonly puedeInstalar = inject(Authorization).can(CRM_PERMISSION.INSTALACIONES_CREAR);
  private readonly puedeDesinstalar = inject(Authorization).can(CRM_PERMISSION.DESINSTALACIONES_CREAR);

  /** `:id` de la ruta. */
  readonly id = input.required({ transform: numberAttribute });

  protected readonly ficha = injectClienteFicha(() => this.id());
  protected readonly tab = injectUrlTab(PESTANAS);
  protected readonly lista = LISTA;
  protected readonly fecha = formatDate;
  protected readonly facturaAbierta = signal(false);
  /** El historial y las comunicaciones no son para el técnico (el servidor tampoco se los da). */
  private readonly esTecnico = inject(AuthStore).role() === RolUsuario.TECNICO;
  protected pestanas(c: ClienteFicha): readonly AppTabItem[] {
    const abiertos = c.ticketSoporte.filter((t) => TICKET_ACTIVO.includes(t.estado)).length;
    return [
      { id: 'resumen', label: 'Resumen', icon: 'lucideUser' },
      { id: 'facturas', label: 'Facturas', icon: 'lucideReceipt', badge: c.facturaInternet.length },
      { id: 'tickets', label: 'Tickets', icon: 'lucideLifeBuoy', badge: abiertos || undefined },
      { id: 'red', label: 'Red', icon: 'lucideWifi' },
      { id: 'archivos', label: 'Archivos', icon: 'lucideImage', badge: c.imagenes.length || undefined },
      { id: 'historial', label: 'Historial', icon: 'lucideHistory', hidden: this.esTecnico },
      { id: 'comunicaciones', label: 'Comunicaciones', icon: 'lucideMessageCircle', hidden: this.esTecnico },
    ];
  }

  protected readonly titulo = computed(() => {
    const c = this.ficha.data();
    return c ? nombreFicha(c) : 'Cliente';
  });
  protected readonly migas = computed(() => [{ label: 'Clientes', link: LISTA }, { label: this.titulo() }]);

  /** Sin permiso de editar, o con el cliente eliminado, no hay acciones: la ficha solo se consulta. */
  protected readonly acciones = computed<readonly AppPageAction[]>(() => {
    const c = this.ficha.data();
    if (!c || c.eliminadoEn) return [];
    const oculto = !this.puedeEditar();
    const ref = { id: c.id, nombreCompleto: nombreFicha(c), excluidoDelCorte: c.exclusionCorte.excluido };
    return [
      { label: 'Editar', icon: 'lucidePencil', primary: true, hidden: oculto, run: () => void this.router.navigate(['/clientes', c.id, 'editar']) },
      { label: 'Generar factura', icon: 'lucideBanknote', hidden: oculto, run: () => this.facturaAbierta.set(true) },
      { label: 'Nueva instalación', icon: 'lucideHardHat', hidden: !this.puedeInstalar, run: () => void this.router.navigate(['/instalaciones/nueva'], { queryParams: { clienteId: c.id } }) },
      { label: 'Nueva desinstalación', icon: 'lucideUnplug', hidden: !this.puedeDesinstalar, run: () => void this.router.navigate(['/desinstalaciones/nueva'], { queryParams: { clienteId: c.id } }) },
      {
        label: ref.excluidoDelCorte ? 'Incluir en el corte' : 'Excluir del corte',
        icon: 'lucideScissors',
        hidden: oculto,
        run: () => void this.accionesCliente.alternarCorte(ref),
      },
    ];
  });

  protected readonly generarFacturas = async ({ anio, mes, mesFin }: FacturaDatos): Promise<void> => {
    await this.generar.mutateAsync({ clienteId: this.id(), anio, mes, mesFin: mesFin || undefined });
    this.toast.success(mesFin && mesFin !== mes ? 'Facturas generadas' : 'Factura generada');
  };
}
