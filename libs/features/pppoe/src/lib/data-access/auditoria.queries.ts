import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { injectQuery, keepPreviousData } from '@tanstack/angular-query';
import { API_BASE_URL } from '@nova/core/http';
import { toHttpParams } from '@nova/shared/util';
import { lastValueFrom } from 'rxjs';
import type { AuditoriaPagina, AuditoriaQuery } from './auditoria.models';

@Injectable({ providedIn: 'root' })
export class AuditoriaApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_BASE_URL)}/pppoe-auditoria`;

  lista(query: AuditoriaQuery) {
    return this.http.get<AuditoriaPagina>(this.url, { params: toHttpParams(query) });
  }
}

export const auditoriaKeys = {
  lista: (query: AuditoriaQuery) => ['pppoe', 'auditoria', query] as const,
};

export function injectAuditoriaList(query: () => AuditoriaQuery) {
  const api = inject(AuditoriaApi);
  return injectQuery(() => ({
    queryKey: auditoriaKeys.lista(query()),
    queryFn: () => lastValueFrom(api.lista(query())),
    placeholderData: keepPreviousData,
  }));
}
