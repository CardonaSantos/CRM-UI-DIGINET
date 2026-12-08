import { inject } from '@angular/core';
import { QueryClient, injectMutation, injectQuery, keepPreviousData } from '@tanstack/angular-query';
import { lastValueFrom } from 'rxjs';
import { ServiciosApi } from './servicios.api';
import type {
  PlanBody,
  PlanCambios,
  PlanesQuery,
  PrecioBody,
  ServicioBody,
  ServicioCambios,
  ServiciosQuery,
  TipoServicioBody,
} from './servicios.models';

export const serviciosKeys = {
  planes: ['servicios', 'planes'] as const,
  plan: (id: number) => ['servicios', 'planes', 'detalle', id] as const,
  adicionales: ['servicios', 'adicionales'] as const,
  adicional: (id: number) => ['servicios', 'adicionales', 'detalle', id] as const,
  tipos: ['servicios', 'tipos'] as const,
};

export function injectPlanesList(query: () => PlanesQuery) {
  const api = inject(ServiciosApi);
  return injectQuery(() => ({
    queryKey: [...serviciosKeys.planes, 'lista', query()],
    queryFn: () => lastValueFrom(api.planes(query())),
    placeholderData: keepPreviousData,
  }));
}

export function injectPlan(id: () => number) {
  const api = inject(ServiciosApi);
  return injectQuery(() => ({ queryKey: serviciosKeys.plan(id()), queryFn: () => lastValueFrom(api.plan(id())) }));
}

export function injectServiciosList(query: () => ServiciosQuery) {
  const api = inject(ServiciosApi);
  return injectQuery(() => ({
    queryKey: [...serviciosKeys.adicionales, 'lista', query()],
    queryFn: () => lastValueFrom(api.adicionales(query())),
    placeholderData: keepPreviousData,
  }));
}

export function injectServicio(id: () => number) {
  const api = inject(ServiciosApi);
  return injectQuery(() => ({
    queryKey: serviciosKeys.adicional(id()),
    queryFn: () => lastValueFrom(api.adicional(id())),
  }));
}

export function injectTiposServicio() {
  const api = inject(ServiciosApi);
  return injectQuery(() => ({ queryKey: serviciosKeys.tipos, queryFn: () => lastValueFrom(api.tipos()) }));
}

/** Al terminar, bien o mal, se vuelve a pedir: un rechazo suele ser porque ya cambió. */
function injectServiciosMutation<T, R>(queryKey: readonly string[], mutationFn: (api: ServiciosApi, input: T) => Promise<R>) {
  const api = inject(ServiciosApi);
  const client = inject(QueryClient);
  return injectMutation(() => ({
    mutationFn: (input: T) => mutationFn(api, input),
    onSettled: () => client.invalidateQueries({ queryKey }),
  }));
}

export function injectCrearPlan() {
  return injectServiciosMutation(serviciosKeys.planes, (api, body: PlanBody) => lastValueFrom(api.crearPlan(body)));
}

export function injectActualizarPlan() {
  return injectServiciosMutation(serviciosKeys.planes, (api, { id, cambios }: { id: number; cambios: PlanCambios }) =>
    lastValueFrom(api.actualizarPlan(id, cambios)),
  );
}

export function injectCambiarPrecio() {
  return injectServiciosMutation(serviciosKeys.planes, (api, { id, body }: { id: number; body: PrecioBody }) =>
    lastValueFrom(api.cambiarPrecio(id, body)),
  );
}

export function injectEliminarPlan() {
  return injectServiciosMutation(serviciosKeys.planes, (api, id: number) => lastValueFrom(api.eliminarPlan(id)));
}

export function injectCrearServicio() {
  return injectServiciosMutation(serviciosKeys.adicionales, (api, body: ServicioBody) =>
    lastValueFrom(api.crearAdicional(body)),
  );
}

export function injectActualizarServicio() {
  return injectServiciosMutation(
    serviciosKeys.adicionales,
    (api, { id, cambios }: { id: number; cambios: ServicioCambios }) => lastValueFrom(api.actualizarAdicional(id, cambios)),
  );
}

export function injectEliminarServicio() {
  return injectServiciosMutation(serviciosKeys.adicionales, (api, id: number) =>
    lastValueFrom(api.eliminarAdicional(id)),
  );
}

export function injectCrearTipoServicio() {
  return injectServiciosMutation(serviciosKeys.tipos, (api, body: TipoServicioBody) => lastValueFrom(api.crearTipo(body)));
}
