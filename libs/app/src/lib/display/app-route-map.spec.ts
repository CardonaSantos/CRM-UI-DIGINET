import { TestBed } from '@angular/core/testing';
import { AppRouteMapView } from './app-route-map-view';
import { GOOGLE_MAPS_API_KEY } from '@nova/core/theme';

describe('AppRouteMapView', () => {
  it('sin llave avisa y no pide el script de Google', async () => {
    TestBed.configureTestingModule({ providers: [{ provide: GOOGLE_MAPS_API_KEY, useValue: '' }] });
    const fixture = TestBed.createComponent(AppRouteMapView);
    fixture.componentRef.setInput('points', [{ latitud: 14.6, longitud: -90.5 }]);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('El mapa no está activo');
    expect(el.querySelector('google-map')).toBeNull();
    expect(document.querySelector('script[src*="maps.googleapis.com"]')).toBeNull();
  });
});
