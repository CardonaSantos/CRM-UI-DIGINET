import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL, skipErrorToast } from '@nova/core/http';
import type { Paginated } from '@nova/shared/models';
import { toHttpParams } from '@nova/shared/util';
import type {
  EliminadasQuery,
  FacturaCambios,
  FacturaDetalle,
  FacturaEdicion,
  FacturaEliminada,
  FacturaImpresion,
  FacturasPagina,
  FacturasQuery,
  PagoNuevo,
} from './facturacion.models';

@Injectable({ providedIn: 'root' })
export class FacturacionApi {
  private readonly http = inject(HttpClient);
  private readonly base = inject(API_BASE_URL);

  list(query: FacturasQuery) {
    return this.http.get<FacturasPagina>(`${this.base}/facturacion/facturacion-to-table`, { params: toHttpParams(query) });
  }

  /** El reporte lleva los filtros de la lista, sin paginar ni ordenar. */
  excel({ page: _, limit: __, sortDir: ___, ...filtros }: FacturasQuery) {
    return this.http.get(`${this.base}/facturacion/facturas-excel`, { params: toHttpParams(filtros), responseType: 'blob' });
  }

  impresion(id: number) {
    return this.http.get<FacturaImpresion>(`${this.base}/facturacion/factura-to-pdf/${id}`);
  }

  detalle(id: number) {
    // La página muestra su propio error: al eliminar la factura, el aviso en vivo puede pedirla una vez más.
    return this.http.get<FacturaDetalle>(`${this.base}/facturacion/get-facturacion-with-payments/${id}`, { context: skipErrorToast() });
  }

  paraEditar(id: number) {
    return this.http.get<FacturaEdicion>(`${this.base}/facturacion/get-factura-to-edit/${id}`);
  }

  registrarPago(pago: PagoNuevo) {
    return this.http.post<unknown>(`${this.base}/facturacion/create-new-payment`, pago);
  }

  eliminarPago(pagoId: number, motivo: string) {
    return this.http.delete<unknown>(`${this.base}/facturacion/delete-one-payment/${pagoId}`, { body: { motivo } });
  }

  actualizar(id: number, cambios: FacturaCambios) {
    return this.http.patch<unknown>(`${this.base}/facturacion/update-factura/${id}`, cambios);
  }

  eliminar(facturaId: number, motivo: string) {
    return this.http.delete<unknown>(`${this.base}/facturacion/delete-one-factura`, { body: { facturaId, motivo } });
  }

  eliminadas(query: EliminadasQuery) {
    return this.http.get<Paginated<FacturaEliminada>>(`${this.base}/factura-eliminacion`, { params: toHttpParams(query) });
  }
}
