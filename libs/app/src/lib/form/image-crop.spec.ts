import { ZOOM_MAX, ZOOM_MIN, clampCenter, clampZoom, coverScale, croppedName, sourceRect } from './image-crop';

describe('recorte de imágenes', () => {
  it('a zoom 1 la imagen cubre el marco por el lado más corto', () => {
    // Foto horizontal de 2000×1000 en un marco cuadrado de 400: manda el alto.
    expect(coverScale(2000, 1000, 400, 400)).toBe(0.4);
    // Marco ancho de 400×100 (portada): manda el ancho.
    expect(coverScale(2000, 1000, 400, 100)).toBe(0.2);
  });

  it('el marco no se sale de la imagen', () => {
    const escala = coverScale(2000, 1000, 400, 400);
    // Con la imagen 2000 de ancho y el marco mostrando 1000, el centro va entre 500 y 1500.
    expect(clampCenter({ cx: 0, cy: 0 }, 2000, 1000, 400, 400, escala)).toEqual({ cx: 500, cy: 500 });
    expect(clampCenter({ cx: 5000, cy: 5000 }, 2000, 1000, 400, 400, escala)).toEqual({ cx: 1500, cy: 500 });
    expect(clampCenter({ cx: 1000, cy: 500 }, 2000, 1000, 400, 400, escala)).toEqual({ cx: 1000, cy: 500 });
  });

  it('el recorte es lo que cabe en el marco a esa ampliación', () => {
    const escala = coverScale(2000, 1000, 400, 400) * 2; // zoom 2
    expect(sourceRect({ cx: 1000, cy: 500 }, 400, 400, escala)).toEqual({ sx: 750, sy: 250, sw: 500, sh: 500 });
  });

  it('el zoom queda entre el mínimo y el máximo', () => {
    expect(clampZoom(0.2)).toBe(ZOOM_MIN);
    expect(clampZoom(9)).toBe(ZOOM_MAX);
    expect(clampZoom(2.5)).toBe(2.5);
  });

  it('el archivo recortado conserva el nombre y toma la extensión de su tipo', () => {
    expect(croppedName('mi foto.JPG', 'image/webp')).toBe('mi foto.webp');
    expect(croppedName('yo.png', 'image/png')).toBe('yo.png');
    expect(croppedName('', 'image/jpeg')).toBe('imagen.jpg');
  });
});
