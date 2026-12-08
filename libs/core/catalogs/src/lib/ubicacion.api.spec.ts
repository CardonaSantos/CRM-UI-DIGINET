import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_BASE_URL } from '@nova/core/http';
import { UbicacionApi } from './ubicacion.api';

describe('UbicacionApi', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), { provide: API_BASE_URL, useValue: '/api' }],
    }),
  );

  it('pide los municipios del departamento elegido', () => {
    TestBed.inject(UbicacionApi).municipios(13).subscribe();
    TestBed.inject(HttpTestingController).expectOne('/api/ubicacion/municipios?departamentoId=13');
  });
});
