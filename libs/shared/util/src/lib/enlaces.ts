/** Para llamar: solo dígitos y el `+`. */
export const telefonoUrl = (telefono: string): string => `tel:${telefono.replace(/[^\d+]/g, '')}`;

/** Abre Google Maps con la ruta hasta el punto. */
export const comoLlegarUrl = (punto: { latitud: number; longitud: number }): string =>
  `https://www.google.com/maps/dir/?api=1&destination=${punto.latitud},${punto.longitud}`;
