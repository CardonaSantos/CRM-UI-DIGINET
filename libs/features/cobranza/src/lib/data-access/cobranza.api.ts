import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL, passwordConfirmation } from '@nova/core/http';
import { toHttpParams } from '@nova/shared/util';
import type { CasoMoraDetalle, CasosContadores, CasosFiltros, CasosPagina, CasosQuery } from './cobranza.models';
import type { LoteCorteDetalle, LotesContadores, LotesFiltros, LotesPagina, LotesQuery } from './lotes.models';

@Injectable({ providedIn: 'root' })
export class CobranzaApi {
  private readonly http = inject(HttpClient);
  private readonly raiz = `${inject(API_BASE_URL)}/cobranza`;
  private readonly urlCasos = `${this.raiz}/casos-mora`;
  private readonly urlLotes = `${this.raiz}/lotes-corte`;

  casos(query: CasosQuery) {
    return this.http.get<CasosPagina>(this.urlCasos, { params: toHttpParams(query) });
  }

  contadoresCasos(filtros: CasosFiltros) {
    return this.http.get<CasosContadores>(`${this.urlCasos}/contadores`, { params: toHttpParams(filtros) });
  }

  caso(id: number) {
    return this.http.get<CasoMoraDetalle>(`${this.urlCasos}/${id}`);
  }

  cancelarCaso(id: number, motivo: string) {
    return this.http.post<CasoMoraDetalle>(`${this.urlCasos}/${id}/cancelar`, { motivo });
  }

  lotes(query: LotesQuery) {
    return this.http.get<LotesPagina>(this.urlLotes, { params: toHttpParams(query) });
  }

  contadoresLotes(filtros: LotesFiltros) {
    return this.http.get<LotesContadores>(`${this.urlLotes}/contadores`, { params: toHttpParams(filtros) });
  }

  lote(id: number) {
    return this.http.get<LoteCorteDetalle>(`${this.urlLotes}/${id}`);
  }

  aprobarLote(id: number, contrasenaActual: string) {
    return this.http.post<LoteCorteDetalle>(`${this.urlLotes}/${id}/aprobar`, { contrasenaActual }, { context: passwordConfirmation() });
  }

  cancelarLote(id: number, motivo: string) {
    return this.http.post<LoteCorteDetalle>(`${this.urlLotes}/${id}/cancelar`, { motivo });
  }

  excluirRenglon(loteId: number, renglonId: number, motivo: string) {
    return this.http.post<LoteCorteDetalle>(`${this.urlLotes}/${loteId}/renglones/${renglonId}/excluir`, { motivo });
  }

  reintentarRenglon(loteId: number, renglonId: number, contrasenaActual: string) {
    return this.http.post<LoteCorteDetalle>(`${this.urlLotes}/${loteId}/renglones/${renglonId}/reintentar`, { contrasenaActual }, { context: passwordConfirmation() });
  }
}
