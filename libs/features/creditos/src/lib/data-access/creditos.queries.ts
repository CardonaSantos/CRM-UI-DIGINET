import { inject } from '@angular/core';
import { QueryClient, injectMutation, injectQuery, keepPreviousData } from '@tanstack/angular-query';
import { lastValueFrom } from 'rxjs';
import { CreditosApi } from './creditos.api';
import type { CreditoNuevo, CreditosFiltros, CreditosQuery, ExpedienteGuardar, PagoNuevo, PlantillaLegalCambios, PlantillaLegalNueva, PlantillasQuery } from './creditos.models';

export const creditosKeys = {
  all: ['creditos'] as const,
  list: (query: CreditosQuery) => [...creditosKeys.all, 'list', query] as const,
  contadores: (filtros: CreditosFiltros) => [...creditosKeys.all, 'contadores', filtros] as const,
  detalle: (id: number) => [...creditosKeys.all, 'detalle', id] as const,
  expediente: (clienteId: number) => [...creditosKeys.all, 'expediente', clienteId] as const,
  plantillas: (query: PlantillasQuery) => [...creditosKeys.all, 'plantillas', query] as const,
  plantilla: (id: number) => [...creditosKeys.all, 'plantilla', id] as const,
  variables: () => [...creditosKeys.all, 'variables'] as const,
  documento: (creditoId: number, plantillaId: number) => [...creditosKeys.all, 'documento', creditoId, plantillaId] as const,
  contrato: (creditoId: number) => [...creditosKeys.all, 'contrato', creditoId] as const,
  calificacion: (clienteId: number) => [...creditosKeys.all, 'calificacion', clienteId] as const,
};

export function injectCreditosList(query: () => CreditosQuery) {
  const api = inject(CreditosApi);
  return injectQuery(() => ({
    queryKey: creditosKeys.list(query()),
    queryFn: () => lastValueFrom(api.list(query())),
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: true,
  }));
}

export function injectCreditosContadores(filtros: () => CreditosFiltros) {
  const api = inject(CreditosApi);
  return injectQuery(() => ({
    queryKey: creditosKeys.contadores(filtros()),
    queryFn: () => lastValueFrom(api.contadores(filtros())),
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: true,
  }));
}

export function injectCredito(id: () => number) {
  const api = inject(CreditosApi);
  return injectQuery(() => ({
    queryKey: creditosKeys.detalle(id()),
    queryFn: () => lastValueFrom(api.detalle(id())),
    refetchOnWindowFocus: true,
  }));
}

/** Se pide al abrir la pestaña del cliente, no con el detalle. */
export function injectCalificacion(clienteId: () => number | null, enabled: () => boolean) {
  const api = inject(CreditosApi);
  return injectQuery(() => {
    const id = clienteId();
    return {
      queryKey: creditosKeys.calificacion(id ?? 0),
      queryFn: () => lastValueFrom(api.calificacion(id as number)),
      enabled: enabled() && id !== null,
      staleTime: 60_000,
    };
  });
}

function injectInvalidar() {
  const client = inject(QueryClient);
  return () => client.invalidateQueries({ queryKey: creditosKeys.all });
}

export function injectRegistrarPagoCredito(creditoId: () => number) {
  const api = inject(CreditosApi);
  const invalidar = injectInvalidar();
  return injectMutation(() => ({
    mutationFn: (pago: PagoNuevo) => lastValueFrom(api.registrarPago(creditoId(), pago)),
    onSuccess: invalidar,
  }));
}

export function injectEliminarPagoCredito(creditoId: () => number) {
  const api = inject(CreditosApi);
  const invalidar = injectInvalidar();
  return injectMutation(() => ({
    mutationFn: (v: { pagoId: number; contrasenaActual: string }) => lastValueFrom(api.eliminarPago(creditoId(), v.pagoId, v.contrasenaActual)),
    onSuccess: invalidar,
  }));
}

export function injectPagarMora(creditoId: () => number) {
  const api = inject(CreditosApi);
  const invalidar = injectInvalidar();
  return injectMutation(() => ({
    mutationFn: (moraId: number) => lastValueFrom(api.pagarMora(creditoId(), moraId)),
    onSuccess: invalidar,
  }));
}

export function injectCrearCredito() {
  const api = inject(CreditosApi);
  const invalidar = injectInvalidar();
  return injectMutation(() => ({
    mutationFn: (credito: CreditoNuevo) => lastValueFrom(api.crear(credito)),
    onSuccess: invalidar,
  }));
}

/** Se pide al abrir la pestaña. Sin expediente el servidor responde `{ expediente: null }`. */
export function injectExpediente(clienteId: () => number | null, enabled: () => boolean = () => true) {
  const api = inject(CreditosApi);
  return injectQuery(() => {
    const id = clienteId();
    return {
      queryKey: creditosKeys.expediente(id ?? 0),
      queryFn: () => lastValueFrom(api.expediente(id as number)),
      enabled: enabled() && id !== null,
      refetchOnWindowFocus: true,
    };
  });
}

function injectInvalidarExpediente() {
  const client = inject(QueryClient);
  return (clienteId: number) => client.invalidateQueries({ queryKey: creditosKeys.expediente(clienteId) });
}

export function injectGuardarExpediente(clienteId: () => number) {
  const api = inject(CreditosApi);
  const invalidar = injectInvalidarExpediente();
  return injectMutation(() => ({
    mutationFn: (datos: ExpedienteGuardar) => lastValueFrom(api.guardarExpediente(clienteId(), datos)),
    onSuccess: () => invalidar(clienteId()),
  }));
}

export function injectSubirArchivos(clienteId: () => number) {
  const api = inject(CreditosApi);
  const invalidar = injectInvalidarExpediente();
  return injectMutation(() => ({
    mutationFn: (archivos: readonly { file: File; tipo: string; descripcion: string }[]) => lastValueFrom(api.subirArchivos(clienteId(), archivos)),
    onSuccess: () => invalidar(clienteId()),
  }));
}

export function injectQuitarArchivo(clienteId: () => number) {
  const api = inject(CreditosApi);
  const invalidar = injectInvalidarExpediente();
  return injectMutation(() => ({
    mutationFn: (archivoId: number) => lastValueFrom(api.quitarArchivo(clienteId(), archivoId)),
    onSuccess: () => invalidar(clienteId()),
  }));
}

export function injectQuitarExpediente(clienteId: () => number) {
  const api = inject(CreditosApi);
  const invalidar = injectInvalidarExpediente();
  return injectMutation(() => ({
    mutationFn: () => lastValueFrom(api.quitarExpediente(clienteId())),
    onSuccess: () => invalidar(clienteId()),
  }));
}

export function injectPlantillasLegales(query: () => PlantillasQuery) {
  const api = inject(CreditosApi);
  return injectQuery(() => ({
    queryKey: creditosKeys.plantillas(query()),
    queryFn: () => lastValueFrom(api.plantillas(query())),
    placeholderData: keepPreviousData,
  }));
}

/** Sin id (la pantalla de alta) no se pide nada. */
export function injectPlantillaLegal(id: () => number | undefined) {
  const api = inject(CreditosApi);
  return injectQuery(() => {
    const actual = id();
    return {
      queryKey: creditosKeys.plantilla(actual ?? 0),
      queryFn: () => lastValueFrom(api.plantilla(actual as number)),
      enabled: actual !== undefined,
    };
  });
}

export function injectVariablesDocumento() {
  const api = inject(CreditosApi);
  return injectQuery(() => ({
    queryKey: creditosKeys.variables(),
    queryFn: () => lastValueFrom(api.variables()),
    staleTime: 30 * 60_000,
  }));
}

export function injectCrearPlantillaLegal() {
  const api = inject(CreditosApi);
  const invalidar = injectInvalidar();
  return injectMutation(() => ({
    mutationFn: (plantilla: PlantillaLegalNueva) => lastValueFrom(api.crearPlantilla(plantilla)),
    onSuccess: invalidar,
  }));
}

export function injectEditarPlantillaLegal() {
  const api = inject(CreditosApi);
  const invalidar = injectInvalidar();
  return injectMutation(() => ({
    mutationFn: (v: { id: number; cambios: PlantillaLegalCambios }) => lastValueFrom(api.editarPlantilla(v.id, v.cambios)),
    onSuccess: invalidar,
  }));
}

export function injectActivarPlantilla() {
  const api = inject(CreditosApi);
  const invalidar = injectInvalidar();
  return injectMutation(() => ({
    mutationFn: (v: { id: number; activa: boolean }) => lastValueFrom(api.activarPlantilla(v.id, v.activa)),
    onSuccess: invalidar,
  }));
}

/** El texto con los datos del crédito; sin plantilla elegida no se pide. */
export function injectDocumentoCredito(creditoId: () => number, plantillaId: () => number | null) {
  const api = inject(CreditosApi);
  return injectQuery(() => {
    const plantilla = plantillaId();
    return {
      queryKey: creditosKeys.documento(creditoId(), plantilla ?? 0),
      queryFn: () => lastValueFrom(api.documento(creditoId(), plantilla as number)),
      enabled: plantilla !== null,
    };
  });
}

export function injectContratoCredito(creditoId: () => number) {
  const api = inject(CreditosApi);
  return injectQuery(() => ({
    queryKey: creditosKeys.contrato(creditoId()),
    queryFn: () => lastValueFrom(api.contrato(creditoId())),
  }));
}

export function injectGuardarContrato(creditoId: () => number) {
  const api = inject(CreditosApi);
  const invalidar = injectInvalidar();
  return injectMutation(() => ({
    mutationFn: (plantillaId: number) => lastValueFrom(api.guardarContrato(creditoId(), plantillaId)),
    onSuccess: invalidar,
  }));
}

export function injectQuitarContrato(creditoId: () => number) {
  const api = inject(CreditosApi);
  const invalidar = injectInvalidar();
  return injectMutation(() => ({
    mutationFn: () => lastValueFrom(api.quitarContrato(creditoId())),
    onSuccess: invalidar,
  }));
}
