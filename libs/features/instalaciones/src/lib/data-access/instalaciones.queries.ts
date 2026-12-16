import { inject } from '@angular/core';
import { CLIENTES_KEY } from '@nova/core/facturacion';
import type { NuevaEvidencia } from '@nova/core/operaciones';
import { QueryClient, injectMutation, injectQuery, keepPreviousData } from '@tanstack/angular-query';
import { lastValueFrom } from 'rxjs';
import type { CambiosInstalacion, NuevaInstalacion } from './alta.models';
import { InstalacionesApi } from './instalaciones.api';
import type { Cierre, InstalacionesFiltros, InstalacionesQuery, Reprogramacion } from './instalaciones.models';
import type { AsignadasQuery } from './tecnico.models';

export const instalacionesKeys = {
  all: ['instalaciones'] as const,
  lista: (query: InstalacionesQuery) => [...instalacionesKeys.all, 'lista', query] as const,
  contadores: (filtros: InstalacionesFiltros) => [...instalacionesKeys.all, 'contadores', filtros] as const,
  detalle: (id: number) => [...instalacionesKeys.all, 'detalle', id] as const,
  asignadas: (query: AsignadasQuery) => [...instalacionesKeys.all, 'asignadas', query] as const,
  tecnica: (id: number) => [...instalacionesKeys.all, 'tecnica', id] as const,
  historial: (id: number, page: number, limit: number) => [...instalacionesKeys.all, 'historial', id, page, limit] as const,
  cuenta: (cuentaId: number | null) => [...instalacionesKeys.all, 'cuenta', cuentaId] as const,
  cuentasCliente: (clienteId: number | null) => [...instalacionesKeys.all, 'cuentas-cliente', clienteId] as const,
};

export function injectInstalacionesLista(query: () => InstalacionesQuery) {
  const api = inject(InstalacionesApi);
  return injectQuery(() => ({
    queryKey: instalacionesKeys.lista(query()),
    queryFn: () => lastValueFrom(api.lista(query())),
    placeholderData: keepPreviousData,
    // Los técnicos avanzan sus instalaciones desde el teléfono y no hay aviso en vivo.
    refetchOnWindowFocus: true,
  }));
}

export function injectInstalacionesContadores(filtros: () => InstalacionesFiltros) {
  const api = inject(InstalacionesApi);
  return injectQuery(() => ({
    queryKey: instalacionesKeys.contadores(filtros()),
    queryFn: () => lastValueFrom(api.contadores(filtros())),
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: true,
  }));
}

export function injectInstalacion(id: () => number) {
  const api = inject(InstalacionesApi);
  return injectQuery(() => ({
    queryKey: instalacionesKeys.detalle(id()),
    queryFn: () => lastValueFrom(api.detalle(id())),
    refetchOnWindowFocus: true,
  }));
}

export function injectMisAsignadas(query: () => AsignadasQuery) {
  const api = inject(InstalacionesApi);
  return injectQuery(() => ({
    queryKey: instalacionesKeys.asignadas(query()),
    queryFn: () => lastValueFrom(api.misAsignadas(query())),
    placeholderData: keepPreviousData,
    // La oficina asigna y mueve las visitas y no hay aviso en vivo.
    refetchOnWindowFocus: true,
  }));
}

export function injectInstalacionTecnica(id: () => number) {
  const api = inject(InstalacionesApi);
  return injectQuery(() => ({
    queryKey: instalacionesKeys.tecnica(id()),
    queryFn: () => lastValueFrom(api.detalleTecnico(id())),
    refetchOnWindowFocus: true,
  }));
}

export function injectHistorialPppoe(id: () => number, pagina: () => { page: number; limit: number }) {
  const api = inject(InstalacionesApi);
  return injectQuery(() => ({
    queryKey: instalacionesKeys.historial(id(), pagina().page, pagina().limit),
    queryFn: () => lastValueFrom(api.historialPppoe(id(), pagina())),
    placeholderData: keepPreviousData,
  }));
}

/** Bien o mal se vuelve a pedir: un rechazo suele ser porque la instalación ya cambió. */
function injectAccion<T, R = unknown>(mutationFn: (api: InstalacionesApi, input: T) => Promise<R>) {
  const api = inject(InstalacionesApi);
  const client = inject(QueryClient);
  return injectMutation(() => ({
    mutationFn: (input: T) => mutationFn(api, input),
    onSettled: () => Promise.all([instalacionesKeys.all, CLIENTES_KEY].map((queryKey) => client.invalidateQueries({ queryKey }))),
  }));
}

export function injectReprogramar() {
  return injectAccion((api, { id, body }: { id: number; body: Reprogramacion }) => lastValueFrom(api.reprogramar(id, body)));
}

export function injectIniciar() {
  return injectAccion((api, id: number) => lastValueFrom(api.iniciar(id)));
}

export function injectCompletar() {
  return injectAccion((api, { id, body }: { id: number; body: Cierre }) => lastValueFrom(api.completar(id, body)));
}

export function injectCancelar() {
  return injectAccion((api, { id, motivo }: { id: number; motivo: string }) => lastValueFrom(api.cancelar(id, motivo)));
}

export function injectAnular() {
  return injectAccion((api, { id, ...body }: { id: number; motivo: string; contrasenaActual: string }) => lastValueFrom(api.anular(id, body)));
}

/** El detalle borrado no se vuelve a pedir: daría 404 mientras se sale de la página. */
export function injectEliminar() {
  const api = inject(InstalacionesApi);
  const client = inject(QueryClient);
  return injectMutation(() => ({
    mutationFn: ({ id, contrasenaActual }: { id: number; contrasenaActual: string }) => lastValueFrom(api.eliminar(id, contrasenaActual)),
    onSuccess: (_, { id }) => {
      client.removeQueries({ queryKey: instalacionesKeys.detalle(id) });
      return Promise.all(
        [[...instalacionesKeys.all, 'lista'], [...instalacionesKeys.all, 'contadores'], CLIENTES_KEY].map((queryKey) => client.invalidateQueries({ queryKey })),
      );
    },
  }));
}

export function injectSubirEvidencia() {
  return injectAccion((api, { id, evidencia }: { id: number; evidencia: NuevaEvidencia }) => lastValueFrom(api.subirEvidencia(id, evidencia)));
}

export function injectCuentaPppoe(cuentaId: () => number | null) {
  const api = inject(InstalacionesApi);
  return injectQuery(() => {
    const id = cuentaId();
    return {
      queryKey: instalacionesKeys.cuenta(id),
      queryFn: () => lastValueFrom(api.cuentaPppoe(id as number)),
      enabled: id !== null,
    };
  });
}

export function injectCuentasDelCliente(clienteId: () => number | null) {
  const api = inject(InstalacionesApi);
  return injectQuery(() => {
    const id = clienteId();
    return {
      queryKey: instalacionesKeys.cuentasCliente(id),
      queryFn: () => lastValueFrom(api.cuentasDelCliente(id as number)),
      enabled: id !== null,
    };
  });
}

export function injectCrearInstalacion() {
  const api = inject(InstalacionesApi);
  const client = inject(QueryClient);
  return injectMutation(() => ({
    mutationFn: (body: NuevaInstalacion) => lastValueFrom(api.crear(body)),
    onSuccess: () => Promise.all([instalacionesKeys.all, CLIENTES_KEY].map((queryKey) => client.invalidateQueries({ queryKey }))),
  }));
}

export function injectActualizarInstalacion() {
  return injectAccion((api, { id, cambios }: { id: number; cambios: CambiosInstalacion }) => lastValueFrom(api.actualizar(id, cambios)));
}

export function injectReintentarPrealta() {
  return injectAccion((api, { id, accesoId, routerId }: { id: number; accesoId: number; routerId: number }) => lastValueFrom(api.reintentarPrealta(id, accesoId, routerId)));
}

export function injectActivarPppoe() {
  return injectAccion((api, { id, contrasenaActual }: { id: number; contrasenaActual: string }) => lastValueFrom(api.activarPppoe(id, contrasenaActual)));
}

/** Las credenciales no se guardan en caché: viven mientras la vista las muestra. */
export function injectRevelarCredenciales() {
  const api = inject(InstalacionesApi);
  return injectMutation(() => ({
    mutationFn: (id: number) => lastValueFrom(api.revelarCredenciales(id)),
    gcTime: 0,
  }));
}
