import { TestBed } from '@angular/core/testing';
import { AppSignaturePad } from './app-signature-pad';

describe('app-signature-pad', () => {
  beforeEach(() => {
    const ctx = { fillRect: vi.fn(), beginPath: vi.fn(), moveTo: vi.fn(), lineTo: vi.fn(), stroke: vi.fn(), drawImage: vi.fn() };
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(ctx as unknown as CanvasRenderingContext2D);
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((listo) => listo(new Blob(['x'], { type: 'image/png' })));
  });
  afterEach(() => vi.restoreAllMocks());

  async function montar() {
    const fixture = TestBed.createComponent(AppSignaturePad);
    await fixture.whenStable();
    const lienzo = (fixture.nativeElement as HTMLElement).querySelector('canvas') as HTMLCanvasElement;
    const puntero = (tipo: string) => lienzo.dispatchEvent(new MouseEvent(tipo, { clientX: 5, clientY: 5 }));
    return { pad: fixture.componentInstance, fixture, puntero };
  }

  it('un toque sin arrastrar no es una firma', async () => {
    const { pad, puntero } = await montar();
    puntero('pointerdown');
    puntero('pointerup');
    expect(pad.value()).toBeNull();
  });

  it('al arrastrar entrega un PNG y «Borrar» lo quita', async () => {
    const { pad, fixture, puntero } = await montar();
    puntero('pointerdown');
    puntero('pointermove');
    puntero('pointerup');
    expect(pad.value()?.type).toBe('image/png');
    await fixture.whenStable();
    (fixture.nativeElement as HTMLElement).querySelector('button')?.click();
    expect(pad.value()).toBeNull();
  });
});
