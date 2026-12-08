import { ChangeDetectionStrategy, Component, computed, input, numberAttribute, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { lucideHistory, lucideRouter, lucideWifi } from '@ng-icons/lucide';
import { AppAlert, AppDataReady, AppDataState, AppDetailLayout, AppKeyValue, AppPage, AppSection, AppStack, AppTab, type AppTabItem, injectUrlTab } from '@nova/app';
import type { CuentaDetalle } from '../data-access/cuentas.models';
import { injectCuenta } from '../data-access/cuentas.queries';
import type { AccionCuenta } from '../data-access/operaciones.models';
import type { AccionPppoe } from '../ui/accion-datos';
import { PppoeAccionDialog } from '../ui/accion-dialog';
import { CuentaCredenciales } from '../ui/cuenta-credenciales';
import { datosConexion, datosRegistroCuenta, nombreDe } from '../ui/cuenta-datos';
import { CuentaHistorial } from '../ui/cuenta-historial';
import { CuentaOperaciones } from '../ui/cuenta-operaciones';
import { CuentaResumen } from '../ui/cuenta-resumen';
import { CuentaSituacion } from '../ui/cuenta-situacion';

const PESTANAS = ['cuenta', 'operaciones', 'historial'] as const;
const ENLACE = 'text-primary focus-visible:ring-ring self-start rounded-sm text-sm font-semibold underline-offset-4 outline-none hover:underline focus-visible:ring-2';

/** Una cuenta PPPoE: de quién es, cómo conecta y qué se ha hecho con ella. */
@Component({
  selector: 'nv-cuenta-detail-page',
  imports: [AppPage, AppStack, AppAlert, AppDataState, AppDataReady, AppDetailLayout, AppTab, AppSection, AppKeyValue, RouterLink, CuentaResumen, CuentaCredenciales, CuentaOperaciones, CuentaHistorial, CuentaSituacion, PppoeAccionDialog],
  providers: [provideIcons({ lucideHistory, lucideRouter, lucideWifi })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page [title]="titulo()" backLink="/pppoe/cuentas" [breadcrumbs]="migas()">
      <app-data-state [query]="cuenta" loadingShape="block" [loadingLines]="6">
        <ng-template appDataReady let-c>
          <app-stack gap="md">
            <nv-cuenta-situacion [cuenta]="c" [consultadaEn]="cuenta.dataUpdatedAt()" (reintentar)="reintentar(c)" />
            @if (!c.router.activo) {
              <app-alert tone="warning">El router de esta cuenta está desactivado.</app-alert>
            }
            <app-detail-layout [tabs]="pestanas" [tab]="tab.value()" (tabChange)="tab.set($event)" ariaLabel="Secciones de la cuenta">
              <nv-cuenta-resumen appDetailSummary [cuenta]="c" (pedir)="pedir(c, $event)" />
              <ng-template appTab="cuenta">
                <app-stack gap="md">
                  <nv-cuenta-credenciales [cuentaId]="c.cuentaPppoeId" [usuario]="c.usuario" />
                  <app-section title="Conexión"><app-key-value [items]="conexion(c)" /></app-section>
                  <app-section title="Registro">
                    <app-key-value [items]="registro(c)" />
                    @for (v of c.instalaciones; track v.vinculoId) {
                      <a [class]="enlace" [routerLink]="['/instalaciones', v.instalacion.id]">Ver la instalación #{{ v.instalacion.id }}</a>
                    }
                  </app-section>
                </app-stack>
              </ng-template>
              <ng-template appTab="operaciones"><nv-cuenta-operaciones [cuentaId]="c.cuentaPppoeId" /></ng-template>
              <ng-template appTab="historial"><nv-cuenta-historial [cuentaId]="c.cuentaPppoeId" /></ng-template>
            </app-detail-layout>
          </app-stack>
        </ng-template>
      </app-data-state>
    </app-page>
    <nv-pppoe-accion-dialog [(accion)]="accion" />
  `,
})
export class CuentaDetailPage {
  readonly id = input.required({ transform: numberAttribute });

  protected readonly cuenta = injectCuenta(() => this.id());
  protected readonly tab = injectUrlTab(PESTANAS);
  protected readonly enlace = ENLACE;
  protected readonly conexion = datosConexion;
  protected readonly registro = datosRegistroCuenta;

  protected readonly pestanas: readonly AppTabItem[] = [
    { id: 'cuenta', label: 'Cuenta', icon: 'lucideWifi' },
    { id: 'operaciones', label: 'Operaciones', icon: 'lucideRouter' },
    { id: 'historial', label: 'Historial', icon: 'lucideHistory' },
  ];
  protected readonly titulo = computed(() => this.cuenta.data()?.usuario ?? 'Cuenta PPPoE');
  protected readonly migas = computed(() => [{ label: 'PPPoE' }, { label: 'Cuentas', link: '/pppoe/cuentas' }, { label: this.titulo() }]);

  protected readonly accion = signal<AccionPppoe | null>(null);

  protected pedir(c: CuentaDetalle, tipo: AccionCuenta | 'activar'): void {
    this.accion.set({ tipo, cuentaId: c.cuentaPppoeId, usuario: c.usuario, cliente: nombreDe(c.cliente) });
  }

  protected reintentar(c: CuentaDetalle): void {
    const { operacionId, requiereContrasena } = c.acciones.reintentarOperacion;
    if (operacionId === null) return;
    this.accion.set({ tipo: 'reintentar', operacionId, requiereContrasena, usuario: c.usuario, cliente: nombreDe(c.cliente) });
  }
}
