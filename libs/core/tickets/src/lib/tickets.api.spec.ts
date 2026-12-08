import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_BASE_URL } from '@nova/core/http';
import { TicketsApi } from './tickets.api';

describe('TicketsApi', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), { provide: API_BASE_URL, useValue: '/api' }],
    }),
  );

  it('no envía parámetros vacíos (el servidor los rechaza)', () => {
    TestBed.inject(TicketsApi).list({ bandeja: 'EN_PROCESO', limit: 5, search: '', tecnicoIds: [] }).subscribe();
    const req = TestBed.inject(HttpTestingController).expectOne((r) => r.url === '/api/ticket-soporte');
    expect(req.request.params.keys().sort()).toEqual(['bandeja', 'limit']);
  });
});
