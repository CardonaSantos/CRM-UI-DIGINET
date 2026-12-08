import { inject } from '@angular/core';
import { CLIENTES_KEY, FACTURAS_KEY } from '@nova/core/facturacion';
import { QueryClient, injectMutation, injectQuery, keepPreviousData } from '@tanstack/angular-query';
import { downloadBlob, toDayString } from '@nova/shared/util';
import { lastValueFrom } from 'rxjs';
import { FacturacionApi } from './facturacion.api';
import type { EliminadasQuery, FacturaCambios, FacturasQuery, PagoNuevo } from './facturacion.models';

export const facturacionKeys = {
  all: FACTURAS_KEY,
  list: (query: FacturasQuery) => [...facturacionKeys.all, 'lista', query] as const,
  eliminadas: (query: EliminadasQuery) => [...facturacionKeys.all, 'eliminadas', query] as const,
  detalle: (id: number) => [...facturacionKeys.all, 'detalle', id] as const,
  edicion: (id: number) => [...facturacionKeys.all, 'edicion', id] as const,
  impresion: (id: number) => [...facturacionKeys.all, 'impresion', id] as const,
};

export function injectFacturasList(query: () => FacturasQuery) {
  const api = inject(FacturacionApi);
  return injectQuery(() => ({
    queryKey: facturacionKeys.list(query()),
    queryFn: () => lastValueFrom(api.list(query())),
    placeholderData: keepPreviousData,
    // El aviso en vivo solo llega a oficina: los demás se ponen al día al volver.
    refetchOnWindowFocus: true,
  }));
}

export function injectFacturasEliminadas(query: () => EliminadasQuery) {
  const api = inject(FacturacionApi);
  return injectQuery(() => ({
    queryKey: facturacionKeys.eliminadas(query()),
    queryFn: () => lastValueFrom(api.eliminadas(query())),
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: true,
  }));
}

export function injectFacturaDetalle(id: () => number) {
  const api = inject(FacturacionApi);
  return injectQuery(() => ({
    queryKey: facturacionKeys.detalle(id()),
    queryFn: () => lastValueFrom(api.detalle(id())),
    retry: false,
    refetchOnWindowFocus: true,
  }));
}

/** Sin caché propia: abrir el formulario siempre lee la factura como está ahora. */
export function injectFacturaEdicion(id: () => number) {
  const api = inject(FacturacionApi);
  return injectQuery(() => ({
    queryKey: facturacionKeys.edicion(id()),
    queryFn: () => lastValueFrom(api.paraEditar(id())),
    gcTime: 0,
    retry: false,
  }));
}

/** Al terminar, bien o mal, se vuelve a pedir: un rechazo suele ser porque ya cambió. */
function injectFacturaMutation<T>(mutationFn: (api: FacturacionApi, input: T) => Promise<unknown>) {
  const api = inject(FacturacionApi);
  const client = inject(QueryClient);
  return injectMutation(() => ({
    mutationFn: (input: T) => mutationFn(api, input),
    onSettled: () => {
      void client.invalidateQueries({ queryKey: CLIENTES_KEY });
      return client.invalidateQueries({ queryKey: facturacionKeys.all });
    },
  }));
}

export function injectRegistrarPago() {
  return injectFacturaMutation((api, pago: PagoNuevo) => lastValueFrom(api.registrarPago(pago)));
}

export function injectEliminarPago() {
  return injectFacturaMutation((api, { pagoId, motivo }: { pagoId: number; motivo: string }) =>
    lastValueFrom(api.eliminarPago(pagoId, motivo)),
  );
}

export function injectActualizarFactura() {
  return injectFacturaMutation((api, { id, cambios }: { id: number; cambios: FacturaCambios }) =>
    lastValueFrom(api.actualizar(id, cambios)),
  );
}

/** Una factura eliminada ya no se vuelve a pedir: su detalle respondería 404. */
export function injectEliminarFactura() {
  const api = inject(FacturacionApi);
  const client = inject(QueryClient);
  return injectMutation(() => ({
    mutationFn: ({ id, motivo }: { id: number; motivo: string }) => lastValueFrom(api.eliminar(id, motivo)),
    onSuccess: (_, { id }) => {
      const eliminada = JSON.stringify(facturacionKeys.detalle(id));
      void client.invalidateQueries({ queryKey: facturacionKeys.detalle(id), refetchType: 'none' });
      void client.invalidateQueries({ queryKey: facturacionKeys.all, predicate: (q) => JSON.stringify(q.queryKey) !== eliminada });
      void client.invalidateQueries({ queryKey: CLIENTES_KEY });
    },
    onError: () => client.invalidateQueries({ queryKey: facturacionKeys.all }),
  }));
}

export function injectExportarFacturas() {
  const api = inject(FacturacionApi);
  return injectMutation(() => ({
    mutationFn: (query: FacturasQuery) => lastValueFrom(api.excel(query)),
    onSuccess: (libro) => downloadBlob(libro, `facturas_${toDayString(new Date())}.xlsx`),
  }));
}

/** Lo que va al papel se pide siempre de nuevo. */
export function injectFacturaImpresion(id: () => number) {
  const api = inject(FacturacionApi);
  return injectQuery(() => ({
    queryKey: facturacionKeys.impresion(id()),
    queryFn: () => lastValueFrom(api.impresion(id())),
    staleTime: 0,
    retry: false,
  }));
}
