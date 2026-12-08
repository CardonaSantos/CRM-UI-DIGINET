import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { type FieldTree, FormField } from '@angular/forms/signals';
import { AppCheckbox, AppCombobox, AppComboboxMulti, AppDatePicker, AppField, AppGrid, AppInput, AppSelect, AppSpan, formatMoney } from '@nova/app';
import { injectPlanesOpciones, injectServiciosOpciones, injectUsuariosOpciones, injectZonasOpciones } from '@nova/core/catalogs';
import { ESTADO_CLIENTE, ESTADOS_ALTA, ESTADOS_CLIENTE } from '../data-access/clientes.models';
import type { ClienteFormValue } from './cliente-form';

const ESTADOS = (lista: readonly (keyof typeof ESTADO_CLIENTE)[]) =>
  lista.map((value) => ({ value, label: ESTADO_CLIENTE[value].label ?? value }));

/**
 * Qué contrata el cliente y cómo se le factura, más su Wi-Fi. Al crear también se pide la IP y el asesor;
 * al editar la IP se muestra aparte, porque la gestiona PPPoE.
 */
@Component({
  selector: 'nv-cliente-servicio-campos',
  imports: [AppGrid, AppSpan, AppField, AppInput, AppSelect, AppCombobox, AppComboboxMulti, AppDatePicker, AppCheckbox, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-grid [cols]="{ base: 1, md: 2 }">
      <app-field label="Plan de internet" for="cliente-plan" [field]="f().servicioWifiId">
        <app-combobox
          inputId="cliente-plan"
          placeholder="Elegir plan"
          [options]="planOptions()"
          [loading]="planes.isLoading()"
          [formField]="f().servicioWifiId"
        />
      </app-field>
      <app-field label="Zona de facturación" for="cliente-zona" hint="Define el día de pago, de factura y de corte" [field]="f().zonaFacturacionId">
        <app-combobox
          inputId="cliente-zona"
          placeholder="Elegir zona"
          [options]="zonaOptions()"
          [loading]="zonas.isLoading()"
          [formField]="f().zonaFacturacionId"
        />
      </app-field>
      <app-field [appSpan]="{ md: 2 }" label="Servicios adicionales" for="cliente-servicios" hint="Opcional" [field]="f().servicesIds">
        <app-combobox-multi
          inputId="cliente-servicios"
          placeholder="Agregar servicio"
          [options]="servicioOptions()"
          [loading]="servicios.isLoading()"
          [formField]="f().servicesIds"
        />
      </app-field>
      <app-field
        label="Estado"
        for="cliente-estado"
        [hint]="alta() ? 'Con qué estado empieza' : 'Si tiene cuenta PPPoE, el estado lo mueve el servicio y aquí no se puede cambiar'"
        [field]="f().estado"
      >
        <app-select inputId="cliente-estado" [options]="estados()" [formField]="f().estado" />
      </app-field>
      <app-field label="Fecha de instalación" for="cliente-instalacion" hint="Opcional" [field]="f().fechaInstalacion">
        <app-date-picker inputId="cliente-instalacion" [formField]="f().fechaInstalacion" />
      </app-field>
      @if (alta()) {
        <app-field label="IP" for="cliente-ip" hint="Opcional. Si no la tiene, se asigna con la cuenta PPPoE" [field]="f().ip">
          <app-input inputId="cliente-ip" [formField]="f().ip" />
        </app-field>
        <app-field label="Asesor" for="cliente-asesor" hint="Opcional" [field]="f().asesorId">
          <app-combobox
            inputId="cliente-asesor"
            placeholder="Sin asesor"
            [options]="asesorOptions()"
            [loading]="usuarios.isLoading()"
            [formField]="f().asesorId"
          />
        </app-field>
      }
      <app-field label="Nombre de la red Wi-Fi" for="cliente-ssid" hint="Opcional" [field]="f().ssidRouter">
        <app-input inputId="cliente-ssid" [formField]="f().ssidRouter" />
      </app-field>
      <app-field label="Contraseña del Wi-Fi" for="cliente-wifi" hint="Opcional" [field]="f().contrasenaWifi">
        <app-input inputId="cliente-wifi" [formField]="f().contrasenaWifi" />
      </app-field>
      <app-checkbox
        [appSpan]="{ md: 2 }"
        label="Enviar recordatorios de pago"
        description="Por WhatsApp, antes de que venza la factura"
        [formField]="f().enviarRecordatorio"
      />
    </app-grid>
  `,
})
export class ClienteServicioCampos {
  readonly f = input.required<FieldTree<ClienteFormValue>>();
  readonly modo = input.required<'alta' | 'edicion'>();

  protected readonly alta = computed(() => this.modo() === 'alta');
  protected readonly estados = computed(() => ESTADOS(this.alta() ? ESTADOS_ALTA : ESTADOS_CLIENTE));

  protected readonly planes = injectPlanesOpciones();
  protected readonly zonas = injectZonasOpciones();
  protected readonly servicios = injectServiciosOpciones();
  protected readonly usuarios = injectUsuariosOpciones();

  /** Un plan inactivo no se asigna a más clientes, pero se muestra si el cliente ya lo tiene. */
  protected readonly planOptions = computed(() =>
    (this.planes.data() ?? [])
      .filter((p) => p.estado === 'ACTIVO' || p.id === this.f().servicioWifiId().value())
      .map((p) => ({ value: p.id, label: p.nombre, description: `${formatMoney(p.precio)}${p.velocidad ? ' · ' + p.velocidad : ''}` })),
  );
  protected readonly zonaOptions = computed(() => (this.zonas.data() ?? []).map((z) => ({ value: z.id, label: z.nombre })));
  protected readonly servicioOptions = computed(() =>
    (this.servicios.data() ?? [])
      .filter((s) => s.estado === 'ACTIVO' || this.f().servicesIds().value().includes(s.id))
      .map((s) => ({ value: s.id, label: s.nombre, description: formatMoney(s.precio) })),
  );
  protected readonly asesorOptions = computed(() => (this.usuarios.data() ?? []).map((u) => ({ value: u.id, label: u.nombre })));
}
