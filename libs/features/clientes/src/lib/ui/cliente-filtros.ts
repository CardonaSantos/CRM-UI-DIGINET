import { ChangeDetectionStrategy, Component, computed, input, linkedSignal, output } from '@angular/core';
import { AppButton, AppCombobox } from '@nova/app';
import {
  injectDepartamentos,
  injectMunicipios,
  injectPlanesOpciones,
  injectRoutersOpciones,
  injectSectoresOpciones,
  injectUsuariosOpciones,
  injectZonasOpciones,
} from '@nova/core/catalogs';
import {
  CUENTA_PPPOE,
  ESTADO_CLIENTE,
  ESTADO_COBRANZA,
  ESTADOS_CLIENTE,
  ESTADOS_COBRANZA,
  type ClientesQuery,
} from '../data-access/clientes.models';

/** Lo que filtran estos controles; el resto de la consulta (página, búsqueda) no es de ellos. */
export type ClienteFiltro = Pick<
  ClientesQuery,
  | 'departamentoId'
  | 'municipioId'
  | 'sectorId'
  | 'zonaId'
  | 'servicioInternetId'
  | 'routerId'
  | 'asesorId'
  | 'estado'
  | 'estadoCobranza'
  | 'conSaldo'
  | 'excluidoCorte'
  | 'pppoe'
>;

const aOpciones = (lista: readonly { id: number; nombre: string }[] | undefined) =>
  (lista ?? []).map((x) => ({ value: x.id, label: x.nombre }));

const PPPOE_OPCIONES = CUENTA_PPPOE.map((value) => ({ value, label: value === 'CON_CUENTA' ? 'Con cuenta PPPoE' : 'Sin cuenta PPPoE' }));

/** Los filtros de sí/no se eligen como texto: `false` no cabe en un combo que usa `null` por «sin elegir». */
const SALDO_OPCIONES = [
  { value: 'CON', label: 'Con saldo pendiente' },
  { value: 'SIN', label: 'Sin saldo pendiente' },
];
const CORTE_OPCIONES = [
  { value: 'SI', label: 'Excluidos del corte' },
  { value: 'NO', label: 'No excluidos del corte' },
];
const aTexto = (valor: boolean | null | undefined, si: string, no: string) => (valor === true ? si : valor === false ? no : null);

/**
 * Una sola fila con lo que más se usa: departamento, municipio, sector, estado, cobranza y zona.
 * Plan, router, asesor, saldo, exclusión del corte y PPPoE están en «Más filtros».
 * Al cambiar el departamento se limpia el municipio, y al cambiar éste, el sector.
 */
@Component({
  selector: 'nv-cliente-filtros',
  imports: [AppCombobox, AppButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-w-0 flex-1 flex-col gap-2' },
  template: `
    <div class="flex flex-wrap items-center gap-2">
      <app-combobox
        class="min-w-36 flex-1"
        inputId="filtro-departamento"
        placeholder="Departamento"
        [options]="departamentoOptions()"
        [loading]="departamentos.isLoading()"
        [value]="value().departamentoId ?? null"
        (valueChange)="cambiar({ departamentoId: $event, municipioId: null, sectorId: null })"
      />
      <app-combobox
        class="min-w-36 flex-1"
        inputId="filtro-municipio"
        placeholder="Municipio"
        [disabled]="!value().departamentoId"
        [options]="municipioOptions()"
        [loading]="municipios.isLoading()"
        [value]="value().municipioId ?? null"
        (valueChange)="cambiar({ municipioId: $event, sectorId: null })"
      />
      <app-combobox
        class="min-w-36 flex-1"
        inputId="filtro-sector"
        placeholder="Sector"
        [options]="sectorOptions()"
        [loading]="sectores.isLoading()"
        [value]="value().sectorId ?? null"
        (valueChange)="cambiar({ sectorId: $event })"
      />
      <app-combobox
        class="min-w-36 flex-1"
        inputId="filtro-estado"
        placeholder="Estado"
        [options]="estados"
        [value]="value().estado ?? null"
        (valueChange)="cambiar({ estado: $event })"
      />
      <app-combobox
        class="min-w-36 flex-1"
        inputId="filtro-cobranza"
        placeholder="Cobranza"
        [options]="cobranzas"
        [value]="value().estadoCobranza ?? null"
        (valueChange)="cambiar({ estadoCobranza: $event })"
      />
      <app-combobox
        class="min-w-36 flex-1"
        inputId="filtro-zona"
        placeholder="Zona de facturación"
        [options]="zonaOptions()"
        [loading]="zonas.isLoading()"
        [value]="value().zonaId ?? null"
        (valueChange)="cambiar({ zonaId: $event })"
      />
      <app-button variant="outline" leftIcon="lucideSlidersHorizontal" (click)="mas.set(!mas())">
        {{ mas() ? 'Menos filtros' : 'Más filtros' }}{{ extrasActivos() ? ' (' + extrasActivos() + ')' : '' }}
      </app-button>
    </div>
    @if (mas()) {
      <div class="flex flex-wrap items-center gap-2">
        <app-combobox
          class="min-w-36 flex-1"
          inputId="filtro-plan"
          placeholder="Plan"
          [options]="planOptions()"
          [loading]="planes.isLoading()"
          [value]="value().servicioInternetId ?? null"
          (valueChange)="cambiar({ servicioInternetId: $event })"
        />
        <app-combobox
          class="min-w-36 flex-1"
          inputId="filtro-router"
          placeholder="Router"
          [options]="routerOptions()"
          [loading]="routers.isLoading()"
          [value]="value().routerId ?? null"
          (valueChange)="cambiar({ routerId: $event })"
        />
        <app-combobox
          class="min-w-36 flex-1"
          inputId="filtro-asesor"
          placeholder="Asesor"
          [options]="asesorOptions()"
          [loading]="usuarios.isLoading()"
          [value]="value().asesorId ?? null"
          (valueChange)="cambiar({ asesorId: $event })"
        />
        <app-combobox
          class="min-w-36 flex-1"
          inputId="filtro-saldo"
          placeholder="Saldo"
          [options]="saldoOpciones"
          [value]="saldo()"
          (valueChange)="cambiar({ conSaldo: $event === null ? null : $event === 'CON' })"
        />
        <app-combobox
          class="min-w-36 flex-1"
          inputId="filtro-corte"
          placeholder="Exclusión del corte"
          [options]="corteOpciones"
          [value]="corte()"
          (valueChange)="cambiar({ excluidoCorte: $event === null ? null : $event === 'SI' })"
        />
        <app-combobox
          class="min-w-36 flex-1"
          inputId="filtro-pppoe"
          placeholder="Cuenta PPPoE"
          [options]="pppoeOpciones"
          [value]="value().pppoe ?? null"
          (valueChange)="cambiar({ pppoe: $event })"
        />
      </div>
    }
  `,
})
export class ClienteFiltros {
  readonly value = input.required<ClienteFiltro>();
  readonly changed = output<ClienteFiltro>();

  protected readonly departamentos = injectDepartamentos();
  protected readonly municipios = injectMunicipios(() => this.value().departamentoId ?? null);
  protected readonly sectores = injectSectoresOpciones(() => this.value().municipioId ?? null);
  protected readonly zonas = injectZonasOpciones();
  protected readonly planes = injectPlanesOpciones();
  protected readonly routers = injectRoutersOpciones();
  protected readonly usuarios = injectUsuariosOpciones();

  protected readonly departamentoOptions = computed(() => aOpciones(this.departamentos.data()));
  protected readonly municipioOptions = computed(() => aOpciones(this.municipios.data()));
  protected readonly sectorOptions = computed(() => aOpciones(this.sectores.data()));
  protected readonly zonaOptions = computed(() => aOpciones(this.zonas.data()));
  protected readonly planOptions = computed(() => aOpciones(this.planes.data()));
  protected readonly routerOptions = computed(() => aOpciones(this.routers.data()));
  protected readonly asesorOptions = computed(() => aOpciones(this.usuarios.data()));

  protected readonly estados = ESTADOS_CLIENTE.map((value) => ({ value, label: ESTADO_CLIENTE[value].label ?? value }));
  protected readonly cobranzas = ESTADOS_COBRANZA.map((value) => ({ value, label: ESTADO_COBRANZA[value].label ?? value }));
  protected readonly pppoeOpciones = PPPOE_OPCIONES;
  protected readonly saldoOpciones = SALDO_OPCIONES;
  protected readonly corteOpciones = CORTE_OPCIONES;
  protected readonly saldo = computed(() => aTexto(this.value().conSaldo, 'CON', 'SIN'));
  protected readonly corte = computed(() => aTexto(this.value().excluidoCorte, 'SI', 'NO'));

  protected readonly extrasActivos = computed(() => {
    const v = this.value();
    return [v.servicioInternetId, v.routerId, v.asesorId, v.conSaldo, v.excluidoCorte, v.pppoe].filter((x) => x !== null && x !== undefined)
      .length;
  });
  /** Abierto si ya hay algo elegido ahí (por ejemplo, al llegar desde un enlace); luego, a gusto del usuario. */
  protected readonly mas = linkedSignal(() => this.extrasActivos() > 0);

  protected cambiar(cambio: ClienteFiltro): void {
    this.changed.emit(cambio);
  }
}
