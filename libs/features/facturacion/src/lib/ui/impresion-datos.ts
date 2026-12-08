import { METODO_PAGO } from '@nova/core/facturacion';
import { periodoTexto } from './factura-detalle-datos';
import type { FacturaImpresion } from '../data-access/facturacion.models';

export const metodoTexto = (metodo: string): string => METODO_PAGO[metodo] ?? metodo;

export const totalPagado = (f: FacturaImpresion): number => Math.round(f.pagos.reduce((suma, p) => suma + p.montoPagado, 0) * 100) / 100;

/** Con un solo pago que la cubre no hace falta repetir cifras ni un saldo en cero. */
export const pagadaDeUna = (f: FacturaImpresion): boolean => f.estadoFacturaInternet !== 'ANULADA' && f.pagos.length === 1 && f.saldoPendiente <= 0;

/** Las facturas antiguas terminan en «precio: 200 Fecha: 5 de enero 2025»: en el recibo se dice qué mes se paga. */
const COLA_ANTIGUA = /[\s,]*precio:\s*Q?\s*[\d.,]+\s*fecha:[\s\S]*$/i;

export function conceptoRecibo({ detalleFactura, periodo }: Pick<FacturaImpresion, 'detalleFactura' | 'periodo'>): string | null {
  if (!detalleFactura) return null;
  const mes = periodoTexto(periodo).replace(' de ', ' ').toLowerCase();
  return detalleFactura.replace(COLA_ANTIGUA, `, del mes de ${mes}`);
}

/** Datos de contacto de la empresa, solo los que existan. */
export function contactoEmpresa({ empresa: e }: FacturaImpresion): string[] {
  return [e.direccion, e.telefono && `Tel. ${e.telefono}`, e.pbx && `PBX ${e.pbx}`, e.correo, e.sitioWeb, e.nit && `NIT ${e.nit}`].filter(
    (linea): linea is string => !!linea,
  );
}
