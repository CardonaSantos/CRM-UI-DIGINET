import { inject } from '@angular/core';
import { QueryClient, injectMutation, injectQuery } from '@tanstack/angular-query';
import { ticketsKeys } from '@nova/core/tickets';
import { lastValueFrom } from 'rxjs';
import { BoletaConformidadApi } from './boleta-conformidad.api';

/* Cuelgan de las claves de tickets: cualquier cambio en un ticket también las refresca. */
export const boletaKeys = {
  boleta: (ticketId: number) => [...ticketsKeys.all, 'boleta', ticketId] as const,
  conformidad: (ticketId: number) => [...ticketsKeys.all, 'conformidad', ticketId] as const,
};

export function injectBoleta(ticketId: () => number) {
  const api = inject(BoletaConformidadApi);
  return injectQuery(() => ({
    queryKey: boletaKeys.boleta(ticketId()),
    queryFn: () => lastValueFrom(api.boleta(ticketId())),
  }));
}

export function injectConformidades(ticketId: () => number) {
  const api = inject(BoletaConformidadApi);
  return injectQuery(() => ({
    queryKey: boletaKeys.conformidad(ticketId()),
    queryFn: () => lastValueFrom(api.historial(ticketId())),
    refetchOnWindowFocus: true,
  }));
}

function injectCambioDeConformidad<T, R>(mutationFn: (api: BoletaConformidadApi, input: T) => Promise<R>) {
  const api = inject(BoletaConformidadApi);
  const client = inject(QueryClient);
  return injectMutation(() => ({
    mutationFn: (input: T) => mutationFn(api, input),
    onSettled: () => client.invalidateQueries({ queryKey: ticketsKeys.all }),
  }));
}

export const injectSolicitarConformidad = () =>
  injectCambioDeConformidad((api, ticketId: number) => lastValueFrom(api.solicitar(ticketId)));

export const injectFirmarComoTecnico = () =>
  injectCambioDeConformidad((api, v: { conformidadId: number; firma: File }) => lastValueFrom(api.firmarTecnico(v.conformidadId, v.firma)));
