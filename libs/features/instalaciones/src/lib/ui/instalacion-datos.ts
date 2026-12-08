import type { AppKeyValueItem, AppSegmentOption } from '@nova/app';
import { ESTADOS_INSTALACION, ESTADO_INSTALACION, type EstadoInstalacion, type Instalacion, type InstalacionDetalle, type InstalacionesContadores, TIPO_INSTALACION } from '../data-access/instalaciones.models';

export type VistaInstalaciones = 'todas' | EstadoInstalacion;

export function vistas(contadores: InstalacionesContadores | undefined): AppSegmentOption<VistaInstalaciones>[] {
  return [
    { value: 'todas', label: 'Todas', badge: contadores?.total },
    ...ESTADOS_INSTALACION.map((estado) => ({ value: estado, label: ESTADO_INSTALACION[estado].label ?? estado, badge: contadores?.porEstado[estado] })),
  ];
}

export function totalCostos(i: Instalacion): number {
  const c = i.costos;
  return c.costoInstalacion + c.costoMateriales + c.costoManoObra + c.costoOtros;
}

export function datosAgenda(i: InstalacionDetalle): AppKeyValueItem[] {
  const fechas: [string, string | null][] = [
    ['Programada para', i.fechaProgramada],
    ['Inició', i.fechaInicio],
    ['Terminó', i.fechaFinalizacion],
    ['Cancelada', i.fechaCancelacion],
    ['Servicio activado', i.fechaActivacionServicio],
  ];
  return [
    ...fechas.filter(([label, value]) => value || label === 'Programada para').map(([label, value]): AppKeyValueItem => ({ label, value, kind: 'datetime' })),
    { label: 'Asesor', value: i.participantes.asesor?.nombre },
    { label: 'Registrada por', value: i.participantes.creadoPor?.nombre },
    ...(i.participantes.completadoPor ? [{ label: 'Completada por', value: i.participantes.completadoPor.nombre }] : []),
  ];
}

export function datosTrabajo(i: InstalacionDetalle): AppKeyValueItem[] {
  const textos: [string, string | null][] = [
    ['Descripción', i.descripcion],
    [i.estado === 'CANCELADA' ? 'Motivo de la cancelación' : 'Motivo', i.motivo],
    ['Observaciones', i.observaciones],
    ['Resultado', i.resultado],
  ];
  return textos.filter(([, value]) => value).map(([label, value]) => ({ label, value, wide: true }));
}

export function datosServicio(i: InstalacionDetalle): AppKeyValueItem[] {
  const plan = i.servicioInternet;
  return [
    { label: 'Tipo', value: TIPO_INSTALACION[i.tipo] },
    { label: 'Plan', value: plan ? [plan.nombre, plan.velocidad].filter(Boolean).join(' · ') : null },
    { label: 'Precio del plan', value: plan?.precio, kind: 'money' },
    { label: 'Conexión', value: i.acceso ? `${i.acceso.tecnologia.replace('_', ' ')} · ${i.acceso.metodoAutenticacion}` : null },
  ];
}

export function datosCostos(i: InstalacionDetalle): AppKeyValueItem[] {
  const c = i.costos;
  return [
    { label: 'Instalación', value: c.costoInstalacion, kind: 'money' },
    { label: 'Materiales', value: c.costoMateriales, kind: 'money' },
    { label: 'Mano de obra', value: c.costoManoObra, kind: 'money' },
    { label: 'Otros', value: c.costoOtros, kind: 'money' },
    { label: 'Costo total', value: totalCostos(i), kind: 'money' },
    { label: 'Cobrado al cliente', value: c.montoCobradoCliente, kind: 'money' },
    ...(c.notas ? [{ label: 'Notas', value: c.notas, wide: true }] : []),
  ];
}
