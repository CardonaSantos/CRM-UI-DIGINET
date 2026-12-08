import type { AppKeyValueItem } from '@nova/app';
import { AVISO_MORA, type CasoMoraDetalle, MOTIVO_CIERRE } from '../data-access/cobranza.models';

/** El servidor solo cierra a mano lo abierto, o lo listado en una zona en solo lista. */
export const sePuedeCancelar = (c: CasoMoraDetalle) => c.estado === 'ABIERTO' || (c.estado === 'EN_COLA' && c.simulado);

const dias = (n: number) => `${n} ${n === 1 ? 'día' : 'días'}`;

export function datosDeuda(c: CasoMoraDetalle): AppKeyValueItem[] {
  return [
    { label: 'Monto vencido', value: c.montoVencido, kind: 'money' },
    { label: 'Facturas vencidas', value: `${c.facturasVencidas} (la zona pide ${c.umbralAplicado})` },
    { label: 'Zona de facturación', value: c.zona.nombre },
    { label: 'Abierto', value: c.creadoEn, kind: 'datetime' },
  ];
}

export function datosSeguimiento(c: CasoMoraDetalle): AppKeyValueItem[] {
  return [
    { label: 'Aviso', value: AVISO_MORA[c.estadoAviso].label },
    c.estadoAviso === 'NO_ENTREGABLE'
      ? { label: 'Primer intento', value: c.avisoPrimerIntentoEn, kind: 'datetime' }
      : { label: 'Aviso enviado', value: c.avisoEnviadoEn, kind: 'datetime' },
    { label: 'Días de gracia', value: dias(c.diasGraciaAplicados) },
    { label: 'Puede cortarse desde', value: c.cortarDesde, kind: 'date' },
    { label: 'Suspendido', value: c.suspendidoEn, kind: 'datetime' },
  ];
}

export function datosCierre(c: CasoMoraDetalle): AppKeyValueItem[] {
  return [
    { label: 'Cerrado', value: c.cerradoEn, kind: 'datetime' },
    { label: 'Por qué', value: c.motivoCierre && MOTIVO_CIERRE[c.motivoCierre] },
    { label: 'Quién', value: c.cerradoPor?.nombre ?? 'El sistema' },
    { label: 'Motivo escrito', value: c.comentarioCierre, wide: true },
  ];
}
