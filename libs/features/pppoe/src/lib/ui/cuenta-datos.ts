import { type AppKeyValueItem, type AppSegmentOption, type AppTimelineItem, formatDateTime } from '@nova/app';
import { ESTADO_PPPOE } from '@nova/core/catalogs';
import { ESTADO_OPERACION, TIPO_OPERACION } from '@nova/core/operaciones';
import { ORIGEN_PPPOE } from '../data-access/auditoria.models';
import { type CuentaDetalle, type CuentasContadores, type EstadoCuenta, ORIGEN_CUENTA, type OperacionDeCuenta } from '../data-access/cuentas.models';

export type VistaCuentas = 'todas' | EstadoCuenta;

/** Las vistas de un toque; los demás estados se eligen en los filtros. */
const VISTAS: readonly [EstadoCuenta, string][] = [
  ['ACTIVA', 'Activas'],
  ['SUSPENDIDA', 'Suspendidas'],
  ['PENDIENTE_ACTIVACION', 'Por activar'],
  ['ERROR', 'Con error'],
];

export function vistasCuentas(contadores: CuentasContadores | undefined): AppSegmentOption<VistaCuentas>[] {
  return [
    { value: 'todas', label: 'Todas', badge: contadores?.total },
    ...VISTAS.map(([value, label]) => ({ value, label, badge: contadores?.porEstado[value] })),
  ];
}

export function nombreDe(c: { nombre: string; apellidos: string | null }): string {
  return [c.nombre, c.apellidos].filter(Boolean).join(' ');
}

export function planDe(s: { nombre: string; velocidad: string | null } | null): string | null {
  return s ? [s.nombre, s.velocidad].filter(Boolean).join(' · ') : null;
}

export function estadoCuenta(estado: string) {
  return ESTADO_PPPOE[estado] ?? { label: estado, tone: 'neutral' as const };
}

export function operacionTexto(o: Pick<OperacionDeCuenta, 'tipo' | 'estado'>): string {
  return `${TIPO_OPERACION[o.tipo]} · ${ESTADO_OPERACION[o.estado].label}`;
}

const humano = (texto: string) => texto.replaceAll('_', ' ');

export function datosConexion(c: CuentaDetalle): AppKeyValueItem[] {
  return [
    { label: 'Plan', value: planDe(c.servicioInternet) },
    { label: 'Precio del plan', value: c.servicioInternet?.precio, kind: 'money' },
    { label: 'Profile en el router', value: c.perfilHomologacion.codigoPerfil },
    { label: 'Router', value: `${c.router.nombre} (${c.router.host})` },
    { label: 'Tecnología', value: humano(c.accesoInternet.tecnologia) },
    { label: 'Autenticación', value: humano(c.accesoInternet.metodoAutenticacion) },
  ];
}

/** Solo las fechas que existen. */
export function datosRegistroCuenta(c: CuentaDetalle): AppKeyValueItem[] {
  const items: AppKeyValueItem[] = [
    { label: 'Origen', value: ORIGEN_CUENTA[c.origen] },
    { label: 'Creada', value: c.generadoEn, kind: 'datetime' },
    { label: 'Creada por', value: c.generadoPor?.nombre },
    { label: 'Adoptada', value: c.adoptadoEn, kind: 'datetime' },
    { label: 'Adoptada por', value: c.adoptadoPor?.nombre },
    { label: 'Última activación', value: c.activadoEn, kind: 'datetime' },
    { label: 'Última suspensión', value: c.suspendidoEn, kind: 'datetime' },
    { label: 'Eliminada', value: c.eliminadoEn, kind: 'datetime' },
    { label: 'Última sincronización', value: c.ultimaSincronizacionEn ? formatDateTime(c.ultimaSincronizacionEn) : 'Nunca' },
  ];
  return items.filter((i) => !!i.value);
}

export function lineaOperaciones(operaciones: readonly OperacionDeCuenta[]): AppTimelineItem[] {
  return operaciones.map((o) => {
    const intento = o.numeroIntento > 1 ? `Intento ${o.numeroIntento}` : null;
    const quien = o.iniciadoPor?.nombre ?? ORIGEN_PPPOE[o.origen];
    return {
      title: operacionTexto(o),
      date: o.creadoEn,
      tone: ESTADO_OPERACION[o.estado].tone,
      description: [o.errorMensaje, o.motivo, intento, quien].filter(Boolean).join(' · '),
    };
  });
}
