import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { AppPrintSheet, formatDate, formatMoney } from '@nova/app';
import type { DocumentoContrato } from '../data-access/contratos.models';
import { costosContrato } from './contrato-datos';
import { ContratoTexto } from './contrato-texto';

/** El contrato en hoja carta: datos del cliente y del servicio, términos y firmas. */
@Component({
  selector: 'nv-contrato-hoja',
  imports: [AppPrintSheet, ContratoTexto],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
  template: `
    @let d = documento();
    <app-print-sheet>
      <header
        class="flex break-inside-avoid flex-wrap items-start justify-between gap-4 border-b border-current/20 pb-4"
      >
        <div class="flex min-w-0 items-center gap-3">
          <img
            src="DIGINETLOGO.png"
            alt=""
            class="size-14 shrink-0 object-contain"
          />
          <div class="min-w-0">
            <p class="text-lg font-bold">{{ d.empresa.nombre }}</p>
            @for (linea of contacto(); track linea) {
              <p class="wrap-break-word text-xs opacity-70">{{ linea }}</p>
            }
          </div>
        </div>
        <div class="text-right">
          <h2 class="font-bold uppercase">Contrato de servicio</h2>
          <p class="text-lg font-bold tabular-nums">
            No. {{ d.documento.numero }}
          </p>
          <p class="text-xs">Emitido: {{ fecha(d.documento.fechaEmision) }}</p>
        </div>
      </header>

      @for (seccion of secciones(); track seccion.titulo) {
        <section class="flex break-inside-avoid flex-col gap-2">
          <h3
            class="border-b border-current/20 pb-1 text-xs font-bold uppercase tracking-wide"
          >
            {{ seccion.titulo }}
          </h3>
          <dl class="grid grid-cols-2 gap-x-6 gap-y-1.5">
            @for (dato of seccion.datos; track dato.nombre) {
              <div class="min-w-0" [class.col-span-2]="dato.ancho">
                <dt class="text-xs opacity-70">{{ dato.nombre }}</dt>
                <dd class="wrap-break-word font-medium">{{ dato.valor }}</dd>
              </div>
            }
          </dl>
        </section>
      }

      @if (costos().lineas.length) {
        <dl
          class="ms-auto flex w-full max-w-xs break-inside-avoid flex-col gap-1 tabular-nums"
        >
          @for (linea of costos().lineas; track linea.nombre) {
            <div class="flex justify-between">
              <dt class="opacity-70">{{ linea.nombre }}</dt>
              <dd>{{ dinero(linea.monto) }}</dd>
            </div>
          }
          <div class="flex justify-between border-t border-current/20 pt-1">
            <dt class="opacity-70">Mensualidad</dt>
            <dd>{{ dinero(d.servicio?.precio ?? 0) }}</dd>
          </div>
          <div
            class="flex justify-between border-t border-current pt-1 text-base font-bold"
          >
            <dt>Total inicial</dt>
            <dd>{{ dinero(costos().inicial) }}</dd>
          </div>
        </dl>
      }

      @if (d.instalacion.observaciones) {
        <section class="flex break-inside-avoid flex-col gap-1">
          <h3
            class="border-b border-current/20 pb-1 text-xs font-bold uppercase tracking-wide"
          >
            Observaciones
          </h3>
          <p class="wrap-break-word whitespace-pre-line">
            {{ d.instalacion.observaciones }}
          </p>
        </section>
      }

      <section class="flex flex-col gap-2">
        <h3
          class="break-after-avoid border-b border-current/20 pb-1 text-xs font-bold uppercase tracking-wide"
        >
          Términos del contrato
        </h3>
        <nv-contrato-texto [texto]="d.documento.contenido" />
      </section>

      <footer class="grid break-inside-avoid grid-cols-2 gap-8 pt-16">
        @for (firma of firmas(); track firma.titulo) {
          <div class="border-t border-current pt-1 text-center">
            <p class="font-bold">{{ firma.titulo }}</p>
            <p class="wrap-break-word text-xs">{{ firma.nombre }}</p>
          </div>
        }
      </footer>
    </app-print-sheet>
  `,
})
export class ContratoHoja {
  readonly documento = input.required<DocumentoContrato>();

  protected readonly fecha = formatDate;
  protected readonly dinero = formatMoney;
  protected readonly costos = computed(() => costosContrato(this.documento()));

  protected readonly contacto = computed(() => {
    const e = this.documento().empresa;
    return [
      e.direccion,
      e.telefono && `Tel. ${e.telefono}`,
      e.pbx && `PBX ${e.pbx}`,
      e.correo,
      e.sitioWeb,
    ].filter((linea): linea is string => !!linea);
  });

  protected readonly secciones = computed(() => {
    const { cliente, instalacion, servicio, facturacion } = this.documento();
    const dato = (nombre: string, valor: string | null, ancho = false) =>
      valor ? [{ nombre, valor, ancho }] : [];
    return [
      {
        titulo: 'Información del cliente',
        datos: [
          ...dato('Nombre', cliente.nombreCompleto, true),
          ...dato('DPI', cliente.dpi),
          ...dato('Teléfono', cliente.telefono),
          ...dato('Dirección del servicio', cliente.direccionServicio, true),
          ...dato('Referencia', instalacion.referenciaUbicacion, true),
        ],
      },
      {
        titulo: 'Servicio contratado',
        datos: [
          ...dato('Plan', servicio?.nombre ?? '—'),
          ...dato('Velocidad', servicio?.velocidad ?? null),
          ...dato(
            'Mensualidad',
            servicio ? formatMoney(servicio.precio) : null,
          ),
          ...dato(
            'Día de pago',
            `Día ${facturacion.diaPagoMensual} de cada mes`,
          ),
          ...dato(
            'Instalación programada',
            instalacion.fechaProgramada
              ? formatDate(instalacion.fechaProgramada)
              : null,
          ),
        ],
      },
    ];
  });

  protected readonly firmas = computed(() => [
    {
      titulo: 'Firma del cliente',
      nombre: this.documento().cliente.nombreCompleto,
    },
    {
      titulo: 'Firma del representante',
      nombre: this.documento().empresa.nombre,
    },
  ]);
}
