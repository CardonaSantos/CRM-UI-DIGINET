import { inject } from '@angular/core';
import { QueryClient, injectMutation, injectQuery, keepPreviousData } from '@tanstack/angular-query';
import { FACTURAS_KEY } from '@nova/core/facturacion';
import { lastValueFrom } from 'rxjs';
import { ClientesApi } from './clientes.api';
import type { BitacoraQuery, ClienteBody, ClienteCambios, GenerarFacturasBody, ClientesQuery, ContactoDatos, EliminarClienteBody } from './clientes.models';

export const clientesKeys = {
  todas: ['clientes'] as const,
  lista: (query: ClientesQuery) => ['clientes', 'lista', query] as const,
  ficha: (id: number) => ['clientes', 'ficha', id] as const,
  historial: (id: number, query: BitacoraQuery) => ['clientes', 'historial', id, query] as const,
  comunicaciones: (id: number, query: BitacoraQuery) => ['clientes', 'comunicaciones', id, query] as const,
  edicion: (id: number) => ['clientes', 'edicion', id] as const,
};

export function injectClientesList(query: () => ClientesQuery) {
  const api = inject(ClientesApi);
  return injectQuery(() => ({
    queryKey: clientesKeys.lista(query()),
    queryFn: () => lastValueFrom(api.listar(query())),
    placeholderData: keepPreviousData,
  }));
}

export function injectClienteFicha(id: () => number) {
  const api = inject(ClientesApi);
  return injectQuery(() => ({
    queryKey: clientesKeys.ficha(id()),
    queryFn: () => lastValueFrom(api.ficha(id())),
    retry: false,
  }));
}

/** `activo` evita pedirlo hasta que se abre la pestaña (y para quien no puede verlo). */
export function injectHistorialCliente(id: () => number, query: () => BitacoraQuery, activo: () => boolean) {
  const api = inject(ClientesApi);
  return injectQuery(() => ({
    queryKey: clientesKeys.historial(id(), query()),
    queryFn: () => lastValueFrom(api.historial(id(), query())),
    enabled: activo(),
    placeholderData: keepPreviousData,
  }));
}

export function injectComunicacionesCliente(id: () => number, query: () => BitacoraQuery, activo: () => boolean) {
  const api = inject(ClientesApi);
  return injectQuery(() => ({
    queryKey: clientesKeys.comunicaciones(id(), query()),
    queryFn: () => lastValueFrom(api.comunicaciones(id(), query())),
    enabled: activo(),
    placeholderData: keepPreviousData,
  }));
}

/** Sin caché propia: abrir el formulario siempre lee al cliente como está ahora. */
export function injectClienteEdicion(id: () => number) {
  const api = inject(ClientesApi);
  return injectQuery(() => ({
    queryKey: clientesKeys.edicion(id()),
    queryFn: () => lastValueFrom(api.paraEditar(id())),
    gcTime: 0,
    staleTime: 0,
    retry: false,
  }));
}

/** Al terminar, bien o mal, se vuelve a pedir: un rechazo suele ser porque ya cambió. */
function injectClienteMutation<T, R>(mutationFn: (api: ClientesApi, input: T) => Promise<R>) {
  const api = inject(ClientesApi);
  const client = inject(QueryClient);
  return injectMutation(() => ({
    mutationFn: (input: T) => mutationFn(api, input),
    onSettled: () => client.invalidateQueries({ queryKey: clientesKeys.todas }),
  }));
}

export function injectExcluirDelCorte() {
  return injectClienteMutation((api, { id, motivo }: { id: number; motivo: string }) => lastValueFrom(api.excluirDelCorte(id, motivo)));
}

export function injectIncluirEnElCorte() {
  return injectClienteMutation((api, id: number) => lastValueFrom(api.incluirEnElCorte(id)));
}

export function injectEliminarCliente() {
  return injectClienteMutation((api, { id, body }: { id: number; body: EliminarClienteBody }) => lastValueFrom(api.eliminar(id, body)));
}

export function injectCrearCliente() {
  return injectClienteMutation((api, body: ClienteBody) => lastValueFrom(api.crear(body)));
}

export function injectActualizarCliente() {
  return injectClienteMutation((api, { id, cambios }: { id: number; cambios: ClienteCambios & { nombre: string } }) =>
    lastValueFrom(api.actualizar(id, cambios)),
  );
}

export function injectAgregarContacto() {
  return injectClienteMutation((api, { id, contacto }: { id: number; contacto: ContactoDatos }) =>
    lastValueFrom(api.agregarContacto(id, contacto)),
  );
}

export function injectActualizarContacto() {
  return injectClienteMutation(
    (api, { id, contactoId, cambios }: { id: number; contactoId: number; cambios: Partial<ContactoDatos> }) =>
      lastValueFrom(api.actualizarContacto(id, contactoId, cambios)),
  );
}

export function injectQuitarContacto() {
  return injectClienteMutation((api, { id, contactoId }: { id: number; contactoId: number }) =>
    lastValueFrom(api.quitarContacto(id, contactoId)),
  );
}

export function injectGenerarFacturas() {
  const client = inject(QueryClient);
  return injectClienteMutation(async (api, body: GenerarFacturasBody) => {
    const generadas = await lastValueFrom(api.generarFacturas(body));
    void client.invalidateQueries({ queryKey: FACTURAS_KEY });
    return generadas;
  });
}

export function injectSubirArchivosCliente() {
  return injectClienteMutation(
    (api, { id, categoria, archivos }: { id: number; categoria: string; archivos: readonly { file: File; titulo: string; descripcion: string }[] }) =>
      lastValueFrom(api.subirArchivos(id, categoria, archivos)),
  );
}

export function injectQuitarArchivoCliente() {
  return injectClienteMutation((api, id: number) => lastValueFrom(api.quitarArchivo(id)));
}
