import type { AppKeyValueItem } from '@nova/app';
import { type ClienteFicha, MODO_CORTE } from '../data-access/clientes.models';

/** Nombre completo del cliente. */
export const nombreFicha = (c: Pick<ClienteFicha, 'nombre' | 'apellidos'>): string => `${c.nombre} ${c.apellidos}`.trim();

/** «14.6, -90.5», o nada si no hay ubicación. */
export function ubicacionTexto(c: ClienteFicha): string | null {
  const u = c.ubicacion;
  return u && u.latitud !== null && u.longitud !== null ? `${u.latitud}, ${u.longitud}` : null;
}

export function datosPersonales(c: ClienteFicha): AppKeyValueItem[] {
  return [
    { label: 'Nombre', value: c.nombre },
    { label: 'Apellidos', value: c.apellidos },
    { label: 'Teléfono', value: c.telefono },
    { label: 'DPI', value: c.dpi },
    { label: 'Referencia', value: c.contactoReferenciaNombre },
    { label: 'Teléfono de referencia', value: c.contactoReferenciaTelefono },
    { label: 'Observaciones', value: c.observaciones, wide: true },
  ];
}

export function datosServicio(c: ClienteFicha): AppKeyValueItem[] {
  const plan = c.servicio;
  return [
    { label: 'Plan', value: plan ? `${plan.nombre}${plan.velocidad ? ` · ${plan.velocidad} Mbps` : ''}` : null },
    { label: 'Precio', value: plan?.precio, kind: 'money' },
    { label: 'Instalado el', value: c.fechaInstalacion, kind: 'date' },
    { label: 'Asesor', value: c.asesor?.nombre },
    { label: 'Recordatorios', value: c.facturacionZona ? (c.facturacionZona.enviarRecordatorio ? 'Sí' : 'No') : null },
  ];
}

/** Días de la zona: pago, generación de la factura y la regla de corte. */
export function datosZona(c: ClienteFicha): AppKeyValueItem[] {
  const z = c.facturacionZona;
  if (!z) return [{ label: 'Zona de facturación', value: null }];
  const { modo, facturasVencidas, diasGracia } = z.corte;
  const regla = [facturasVencidas ? `${facturasVencidas} facturas vencidas` : null, diasGracia ? `${diasGracia} días de gracia` : null]
    .filter(Boolean)
    .join(' · ');
  return [
    { label: 'Zona de facturación', value: z.nombre },
    { label: 'Día de pago', value: z.diaPago },
    { label: 'Se factura el día', value: z.diaGeneracionFactura },
    { label: 'Corte', value: `${MODO_CORTE[modo].label}${regla ? ` (${regla})` : ''}` },
  ];
}


