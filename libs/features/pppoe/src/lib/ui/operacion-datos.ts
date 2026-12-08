import { type AppKeyValueItem, type AppSegmentOption, type AppStatusStyle, type AppTimelineItem } from '@nova/app';
import { ESTADO_OPERACION, TIPO_OPERACION } from '@nova/core/operaciones';
import { ORIGEN_PPPOE } from '../data-access/auditoria.models';
import {
  ESTADOS_DE_VISTA,
  type EstadoPaso,
  type OperacionDetalle,
  type OperacionFila,
  type OperacionesContadores,
  type TipoPaso,
  VISTAS_OPERACION,
  type VistaOperaciones,
} from '../data-access/operaciones.models';
import { nombreDe } from './cuenta-datos';

const NOMBRE_VISTA: Record<(typeof VISTAS_OPERACION)[number], string> = { fallo: 'Con fallo', curso: 'En curso', correctas: 'Correctas', canceladas: 'Canceladas' };

export function vistasOperaciones(contadores: OperacionesContadores | undefined): AppSegmentOption<VistaOperaciones>[] {
  return [
    { value: 'todas', label: 'Todas', badge: contadores?.total },
    ...VISTAS_OPERACION.map((value) => ({
      value,
      label: NOMBRE_VISTA[value],
      badge: contadores && ESTADOS_DE_VISTA[value].reduce((suma, estado) => suma + (contadores.porEstado[estado] ?? 0), 0),
    })),
  ];
}

export function tituloOperacion(o: Pick<OperacionFila, 'tipo' | 'contextoEliminacion'>): string {
  return o.contextoEliminacion === 'BAJA_MANUAL' ? 'Baja de la cuenta' : TIPO_OPERACION[o.tipo];
}

export const clienteDeOperacion = (o: OperacionFila) => nombreDe(o.cuentaPppoe.accesoInternet.cliente);
export const quienPidio = (o: OperacionFila) => o.iniciadoPor?.nombre ?? ORIGEN_PPPOE[o.origen];

export function datosOperacion(o: OperacionDetalle): AppKeyValueItem[] {
  const items: AppKeyValueItem[] = [
    { label: 'Pedida', value: o.creadoEn, kind: 'datetime' },
    { label: 'Quién', value: quienPidio(o) },
    { label: 'Terminó', value: o.finalizadoEn, kind: 'datetime' },
    { label: 'Intento', value: o.numeroIntento },
    { label: 'Router', value: o.mikrotikRouter.nombre },
    { label: 'Profile', value: o.codigoPerfilSnapshot },
    { label: 'Motivo', value: o.motivo, wide: true },
  ];
  return items.filter((i) => !!i.value);
}

const PASO: Record<TipoPaso, string> = {
  CONECTAR_ROUTER: 'Conectar con el router',
  BUSCAR_SECRET: 'Buscar el usuario',
  AGREGAR_SECRET: 'Crear el usuario',
  CONFIRMAR_SECRET: 'Comprobar el usuario',
  HABILITAR_SECRET: 'Habilitar el usuario',
  DESHABILITAR_SECRET: 'Deshabilitar el usuario',
  REMOVER_SESION_ACTIVA: 'Cortar la sesión abierta',
  ELIMINAR_SECRET: 'Eliminar el usuario',
};

const ESTADO_PASO: Record<EstadoPaso, AppStatusStyle> = {
  PENDIENTE: { label: 'Pendiente', tone: 'neutral' },
  EJECUTANDO: { label: 'En curso', tone: 'info' },
  EXITOSO: { label: 'Bien', tone: 'success' },
  FALLIDO: { label: 'Falló', tone: 'danger' },
  OMITIDO: { label: 'No hizo falta', tone: 'neutral' },
};

export function lineaPasos(pasos: OperacionDetalle['pasos']): AppTimelineItem[] {
  return pasos.map((p) => ({
    title: `${PASO[p.tipo]} · ${ESTADO_PASO[p.estado].label}`,
    tone: ESTADO_PASO[p.estado].tone,
    date: p.iniciadoEn ?? undefined,
    description: p.errorMensaje ?? undefined,
  }));
}

export const estadoOperacion = (estado: OperacionFila['estado']) => ESTADO_OPERACION[estado];
