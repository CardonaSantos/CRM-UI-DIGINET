import { type AppKeyValueItem, formatMonthYear } from '@nova/app';
import { periodoFecha } from '@nova/core/facturacion';
import type { FacturaDetalle } from '../data-access/facturacion.models';

export const nombreCliente = (c: { nombre: string; apellidos: string | null }): string => `${c.nombre} ${c.apellidos ?? ''}`.trim();

export function periodoTexto(periodo: string): string {
  const fecha = periodoFecha(periodo);
  return fecha ? formatMonthYear(fecha) : periodo;
}

const conDato = (items: AppKeyValueItem[]) => items.filter((i) => i.value !== null && i.value !== undefined && i.value !== '');

export function datosFactura(f: FacturaDetalle): AppKeyValueItem[] {
  return conDato([
    { label: 'Monto', value: f.montoPago, kind: 'money' },
    { label: 'Saldo pendiente', value: f.saldoPendiente, kind: 'money' },
    { label: 'Emitida', value: f.creadoEn, kind: 'date' },
    { label: 'Vence', value: f.fechaPagoEsperada, kind: 'date' },
    { label: 'Pagada el', value: f.fechaPagada, kind: 'date' },
    { label: 'Generada por', value: f.creador?.nombre },
    { label: 'Detalle', value: f.detalleFactura, wide: true },
  ]);
}

export function datosCliente(f: FacturaDetalle): AppKeyValueItem[] {
  const c = f.cliente;
  const plan = c.servicioInternet;
  return conDato([
    { label: 'Teléfono', value: c.telefono },
    { label: 'DPI', value: c.dpi },
    { label: 'Plan', value: plan ? [plan.nombre, plan.velocidad].filter(Boolean).join(' · ') : null },
    { label: 'Zona de facturación', value: c.facturacionZona?.nombre },
    { label: 'Dirección', value: c.direccion, wide: true },
  ]);
}
