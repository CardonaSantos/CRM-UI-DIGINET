/**
 * Guarda un archivo ya descargado. Para Excel y PDF protegidos se piden con
 * `HttpClient` (`responseType: 'blob'`, así viaja el token) y luego esto.
 * El nombre lo decide la UI: el servidor no expone `Content-Disposition`.
 */
export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  anchor.click();
  URL.revokeObjectURL(url);
}
