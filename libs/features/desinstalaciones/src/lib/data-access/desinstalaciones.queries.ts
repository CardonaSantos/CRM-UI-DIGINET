import { inject } from '@angular/core';
import { CLIENTES_KEY } from '@nova/core/facturacion';
import type { NuevaEvidencia } from '@nova/core/operaciones';
import { QueryClient, injectMutation, injectQuery, keepPreviousData } from '@tanstack/angular-query';
import { lastValueFrom } from 'rxjs';
import type { CambiosDesinstalacion, NuevaDesinstalacion } from './alta.models';
import type { Aprobacion } from './autorizaciones.models';
import { DesinstalacionesApi } from './desinstalaciones.api';
import type { CierreDesinstalacion, DesinstalacionesFiltros, DesinstalacionesQuery } from './desinstalaciones.models';

export const desinstalacionesKeys = {
  all: ['desinstalaciones'] as const,
  lista: (query: DesinstalacionesQuery) => [...desinstalacionesKeys.all, 'lista', query] as const,
  contadores: (filtros: DesinstalacionesFiltros) => [...desinstalacionesKeys.all, 'contadores', filtros] as const,
  detalle: (id: number) => [...desinstalacionesKeys.all, 'detalle', id] as const,
  autorizaciones: (query: { page: number; limit: number }) => [...desinstalacionesKeys.all, 'autorizaciones', query] as const,
  contexto: (clienteId: number | null) => [...desinstalacionesKeys.all, 'contexto', clienteId] as const,
};

export function injectDesinstalacionesLista(query: () => DesinstalacionesQuery) {
  const api = inject(DesinstalacionesApi);
  return injectQuery(() => ({
    queryKey: desinstalacionesKeys.lista(query()),
    queryFn: () => lastValueFrom(api.lista(query())),
    placeholderData: keepPreviousData,
    // Los técnicos avanzan desde el teléfono y no hay aviso en vivo.
    refetchOnWindowFocus: true,
  }));
}

export function injectDesinstalacionesContadores(filtros: () => DesinstalacionesFiltros) {
  const api = inject(DesinstalacionesApi);
  return injectQuery(() => ({
    queryKey: desinstalacionesKeys.contadores(filtros()),
    queryFn: () => lastValueFrom(api.contadores(filtros())),
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: true,
  }));
}

export function injectDesinstalacion(id: () => number) {
  const api = inject(DesinstalacionesApi);
  return injectQuery(() => ({
    queryKey: desinstalacionesKeys.detalle(id()),
    queryFn: () => lastValueFrom(api.detalle(id())),
    refetchOnWindowFocus: true,
  }));
}

export function injectSolicitudes(query: () => { page: number; limit: number }) {
  const api = inject(DesinstalacionesApi);
  return injectQuery(() => ({
    queryKey: desinstalacionesKeys.autorizaciones(query()),
    queryFn: () => lastValueFrom(api.autorizaciones(query())),
    placeholderData: keepPreviousData,
    // Otra persona puede pedir o responder mientras la bandeja está abierta.
    refetchOnWindowFocus: true,
  }));
}

/** Los servicios del cliente que se pueden retirar. */
export function injectContextoDesinstalacion(clienteId: () => number | null) {
  const api = inject(DesinstalacionesApi);
  return injectQuery(() => ({
    queryKey: desinstalacionesKeys.contexto(clienteId()),
    queryFn: () => lastValueFrom(api.contexto(clienteId() as number)),
    enabled: clienteId() !== null,
  }));
}

/** Datos, costos y técnicos van por rutas distintas; primero se quita, para liberar el puesto de responsable. */
async function guardarCambios(api: DesinstalacionesApi, id: number, { datos, costos, quitar, asignar }: CambiosDesinstalacion): Promise<void> {
  if (datos) await lastValueFrom(api.actualizar(id, datos));
  if (costos) await lastValueFrom(api.actualizarCostos(id, costos));
  for (const asignacionId of quitar) await lastValueFrom(api.quitarTecnico(id, asignacionId));
  for (const tecnico of asignar) await lastValueFrom(api.asignarTecnico(id, tecnico));
}

/** Bien o mal se vuelve a pedir: un rechazo suele ser porque la desinstalación ya cambió. */
function injectAccion<T>(mutationFn: (api: DesinstalacionesApi, input: T) => Promise<unknown>) {
  const api = inject(DesinstalacionesApi);
  const client = inject(QueryClient);
  return injectMutation(() => ({
    mutationFn: (input: T) => mutationFn(api, input),
    onSettled: () => Promise.all([desinstalacionesKeys.all, CLIENTES_KEY].map((queryKey) => client.invalidateQueries({ queryKey }))),
  }));
}

export function injectCrearDesinstalacion() {
  const api = inject(DesinstalacionesApi);
  const client = inject(QueryClient);
  return injectMutation(() => ({
    mutationFn: (nueva: NuevaDesinstalacion) => lastValueFrom(api.crear(nueva)),
    onSuccess: () => Promise.all([desinstalacionesKeys.all, CLIENTES_KEY].map((queryKey) => client.invalidateQueries({ queryKey }))),
  }));
}

export function injectGuardarDesinstalacion() {
  return injectAccion((api, { id, cambios }: { id: number; cambios: CambiosDesinstalacion }) => guardarCambios(api, id, cambios));
}

export function injectSolicitarAutorizacion() {
  return injectAccion((api, { id, motivo }: { id: number; motivo?: string }) => lastValueFrom(api.solicitarAutorizacion(id, motivo)));
}

export function injectAprobar() {
  return injectAccion((api, { id, aprobacion }: { id: number; aprobacion: Aprobacion }) => lastValueFrom(api.aprobar(id, aprobacion)));
}

export function injectRechazar() {
  return injectAccion((api, { id, comentario }: { id: number; comentario: string }) => lastValueFrom(api.rechazar(id, comentario)));
}

export function injectReprogramar() {
  return injectAccion((api, { id, fecha }: { id: number; fecha: string }) => lastValueFrom(api.reprogramar(id, fecha)));
}

export function injectCompletar() {
  return injectAccion((api, { id, cierre }: { id: number; cierre: CierreDesinstalacion }) => lastValueFrom(api.completar(id, cierre)));
}

export function injectCancelar() {
  return injectAccion((api, { id, observaciones }: { id: number; observaciones: string }) => lastValueFrom(api.cancelar(id, observaciones)));
}

export function injectFallar() {
  return injectAccion((api, { id, resultado }: { id: number; resultado: string }) => lastValueFrom(api.fallar(id, resultado)));
}

export function injectSubirEvidencia() {
  return injectAccion((api, { id, evidencia }: { id: number; evidencia: NuevaEvidencia }) => lastValueFrom(api.subirEvidencia(id, evidencia)));
}
