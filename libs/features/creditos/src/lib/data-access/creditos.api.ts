import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL, passwordConfirmation } from '@nova/core/http';
import type { Paginated } from '@nova/shared/models';
import { toHttpParams } from '@nova/shared/util';
import type {
  CalificacionResponse,
  Credito,
  ContratoCredito,
  ContratoRespuesta,
  DocumentoGenerado,
  PlantillaLegal,
  PlantillaLegalCambios,
  PlantillaLegalNueva,
  PlantillaLegalResumen,
  PlantillasQuery,
  VariableDocumento,
  CreditoCambiado,
  CreditoNuevo,
  Expediente,
  ExpedienteGuardar,
  ExpedienteRespuesta,
  CreditoDetalle,
  CreditosContadores,
  CreditosFiltros,
  CreditosQuery,
  PagoNuevo,
  PagoRegistrado,
} from './creditos.models';

@Injectable({ providedIn: 'root' })
export class CreditosApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_BASE_URL)}/credito`;
  private readonly plantillasUrl = `${inject(API_BASE_URL)}/plantillas-legales`;

  list(query: CreditosQuery) {
    return this.http.get<Paginated<Credito>>(this.url, { params: toHttpParams(query) });
  }

  contadores(filtros: CreditosFiltros) {
    return this.http.get<CreditosContadores>(`${this.url}/contadores`, { params: toHttpParams(filtros) });
  }

  detalle(id: number) {
    return this.http.get<CreditoDetalle>(`${this.url}/${id}`);
  }

  calificacion(clienteId: number) {
    return this.http.get<CalificacionResponse>(`${this.url}/cliente/${clienteId}/calificacion`);
  }

  registrarPago(creditoId: number, pago: PagoNuevo) {
    return this.http.post<PagoRegistrado>(`${this.url}/${creditoId}/pagos`, pago);
  }

  /** Solo administración y con su contraseña: un 401/403 aquí es contraseña mala, no sesión vencida. */
  eliminarPago(creditoId: number, pagoId: number, contrasenaActual: string) {
    return this.http.post<CreditoCambiado>(
      `${this.url}/${creditoId}/pagos/${pagoId}/eliminar`,
      { contrasenaActual },
      { context: passwordConfirmation() },
    );
  }

  pagarMora(creditoId: number, moraId: number) {
    return this.http.post<CreditoCambiado>(`${this.url}/${creditoId}/moras/${moraId}/pagar`, {});
  }

  crear(credito: CreditoNuevo) {
    return this.http.post<CreditoDetalle>(this.url, credito);
  }

  expediente(clienteId: number) {
    return this.http.get<ExpedienteRespuesta>(`${this.url}/cliente/${clienteId}/expediente`);
  }

  guardarExpediente(clienteId: number, datos: ExpedienteGuardar) {
    return this.http.put<Expediente>(`${this.url}/cliente/${clienteId}/expediente`, datos);
  }

  /** `tipos` y `descripciones` van en el mismo orden que `archivos`. */
  subirArchivos(clienteId: number, archivos: readonly { file: File; tipo: string; descripcion: string }[]) {
    const cuerpo = new FormData();
    for (const a of archivos) {
      cuerpo.append('archivos', a.file);
      cuerpo.append('tipos', a.tipo);
      cuerpo.append('descripciones', a.descripcion);
    }
    return this.http.post<Expediente>(`${this.url}/cliente/${clienteId}/expediente/archivos`, cuerpo);
  }

  quitarArchivo(clienteId: number, archivoId: number) {
    return this.http.delete<void>(`${this.url}/cliente/${clienteId}/expediente/archivos/${archivoId}`);
  }

  quitarExpediente(clienteId: number) {
    return this.http.delete<void>(`${this.url}/cliente/${clienteId}/expediente`);
  }

  plantillas(query: PlantillasQuery) {
    return this.http.get<Paginated<PlantillaLegalResumen>>(this.plantillasUrl, { params: toHttpParams(query) });
  }

  variables() {
    return this.http.get<VariableDocumento[]>(`${this.plantillasUrl}/variables`);
  }

  plantilla(id: number) {
    return this.http.get<PlantillaLegal>(`${this.plantillasUrl}/${id}`);
  }

  crearPlantilla(plantilla: PlantillaLegalNueva) {
    return this.http.post<PlantillaLegal>(this.plantillasUrl, plantilla);
  }

  editarPlantilla(id: number, cambios: PlantillaLegalCambios) {
    return this.http.patch<PlantillaLegal>(`${this.plantillasUrl}/${id}`, cambios);
  }

  activarPlantilla(id: number, activa: boolean) {
    return this.http.patch<PlantillaLegal>(`${this.plantillasUrl}/${id}/${activa ? 'activar' : 'desactivar'}`, {});
  }

  documento(creditoId: number, plantillaId: number) {
    return this.http.get<DocumentoGenerado>(`${this.url}/${creditoId}/documento`, { params: toHttpParams({ plantillaId }) });
  }

  contrato(creditoId: number) {
    return this.http.get<ContratoRespuesta>(`${this.url}/${creditoId}/contrato`);
  }

  guardarContrato(creditoId: number, plantillaId: number) {
    return this.http.post<ContratoCredito>(`${this.url}/${creditoId}/contrato`, { plantillaId });
  }

  quitarContrato(creditoId: number) {
    return this.http.delete<void>(`${this.url}/${creditoId}/contrato`);
  }
}
