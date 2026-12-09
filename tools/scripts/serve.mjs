/**
 * Servidor de producción de la UI, sin dependencias.
 *
 *  - Sirve la UI compilada (`dist/apps/crm/browser`) con respaldo a `index.html` para las rutas de Angular.
 *  - Redirige `/api/*` (HTTP y WebSocket) al backend, como hace el proxy de desarrollo
 *    (`apps/crm/proxy.conf.json`): quita el prefijo `/api`. Así el navegador habla solo con este
 *    servidor: no hace falta CORS ni compilar la UI con la URL de cada cliente.
 *
 * Variables de entorno:
 *   PORT     Puerto (Railway lo pone solo). Por defecto 8080.
 *   API_URL  URL del backend, p. ej. https://mi-servidor.up.railway.app o la interna
 *            http://mi-servidor.railway.internal:3000. Obligatoria para que la UI funcione.
 *   DIST_DIR Carpeta de la UI compilada (por defecto dist/apps/crm/browser).
 */
import { createReadStream, existsSync, statSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import http from 'node:http';
import https from 'node:https';
import net from 'node:net';
import path from 'node:path';
import tls from 'node:tls';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { gzip } from 'node:zlib';

const gzipAsync = promisify(gzip);
const RAIZ = path.resolve(process.env.DIST_DIR ?? path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'dist', 'apps', 'crm', 'browser'));
const PUERTO = Number(process.env.PORT ?? 8080);
const PREFIJO_API = '/api';

const apiUrl = (() => {
  const valor = process.env.API_URL?.trim();
  if (!valor) return null;
  try {
    const url = new URL(valor);
    return { url, seguro: url.protocol === 'https:', base: url.pathname.replace(/\/+$/, '') };
  } catch {
    console.error(`API_URL no es una URL válida: ${valor}`);
    return null;
  }
})();

const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif',
  '.ico': 'image/x-icon', '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json', '.map': 'application/json',
};
const COMPRIMIBLES = new Set(['.html', '.js', '.mjs', '.css', '.json', '.svg', '.txt', '.webmanifest']);
/** Los archivos compilados llevan un hash en el nombre (`chunk-ABCD1234.js`): no cambian nunca. */
const CON_HASH = /[-.][A-Z0-9]{8}\.[a-z0-9]+$/;
const cacheGzip = new Map();

const json = (res, estado, cuerpo) => {
  res.writeHead(estado, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  res.end(JSON.stringify(cuerpo));
};

// ───────────── proxy hacia el backend ─────────────
const sinApi = (res) =>
  json(res, 503, { statusCode: 503, codigo: 'API_NO_CONFIGURADA', message: 'El servidor de la UI no tiene configurada la variable API_URL.' });

const sinConexion = (res) =>
  json(res, 502, { statusCode: 502, codigo: 'SERVIDOR_NO_DISPONIBLE', message: 'No se pudo conectar con el servidor del CRM. Inténtalo de nuevo en un momento.' });

/** El backend deja pasar las peticiones sin `Origin` (apps y otros servidores): el navegador ya habló con este mismo origen. */
const cabecerasHacia = (req) => {
  const cabeceras = { ...req.headers, host: apiUrl.url.host };
  delete cabeceras.origin;
  cabeceras['x-forwarded-for'] = [req.headers['x-forwarded-for'], req.socket.remoteAddress].filter(Boolean).join(', ');
  cabeceras['x-forwarded-proto'] = req.headers['x-forwarded-proto'] ?? 'https';
  return cabeceras;
};

const rutaHacia = (req) => apiUrl.base + req.url.slice(PREFIJO_API.length);

function redirigirHttp(req, res) {
  if (!apiUrl) return sinApi(res);
  const cliente = apiUrl.seguro ? https : http;
  const saliente = cliente.request(
    { hostname: apiUrl.url.hostname, port: apiUrl.url.port || (apiUrl.seguro ? 443 : 80), method: req.method, path: rutaHacia(req), headers: cabecerasHacia(req) },
    (respuesta) => {
      res.writeHead(respuesta.statusCode ?? 502, respuesta.headers);
      respuesta.pipe(res);
    },
  );
  saliente.on('error', () => (res.headersSent ? res.destroy() : sinConexion(res)));
  req.pipe(saliente);
}

function redirigirSocket(req, socket, cabeza) {
  if (!apiUrl) return socket.destroy();
  const puerto = Number(apiUrl.url.port || (apiUrl.seguro ? 443 : 80));
  const hacia = apiUrl.seguro
    ? tls.connect({ host: apiUrl.url.hostname, port: puerto, servername: apiUrl.url.hostname })
    : net.connect({ host: apiUrl.url.hostname, port: puerto });
  const cerrar = () => {
    socket.destroy();
    hacia.destroy();
  };
  hacia.on('error', cerrar);
  socket.on('error', cerrar);
  hacia.on(apiUrl.seguro ? 'secureConnect' : 'connect', () => {
    const cabeceras = cabecerasHacia(req);
    const lineas = Object.entries(cabeceras).map(([nombre, valor]) => `${nombre}: ${Array.isArray(valor) ? valor.join(', ') : valor}`);
    hacia.write(`${req.method} ${rutaHacia(req)} HTTP/1.1\r\n${lineas.join('\r\n')}\r\n\r\n`);
    if (cabeza?.length) hacia.write(cabeza);
    socket.pipe(hacia).pipe(socket);
  });
}

// ───────────── archivos estáticos ─────────────
async function servirArchivo(req, res, archivo) {
  const extension = path.extname(archivo).toLowerCase();
  const esIndex = path.basename(archivo) === 'index.html';
  const cabeceras = {
    'content-type': TIPOS[extension] ?? 'application/octet-stream',
    'cache-control': esIndex ? 'no-cache' : CON_HASH.test(archivo) ? 'public, max-age=31536000, immutable' : 'public, max-age=3600',
    'x-content-type-options': 'nosniff',
    vary: 'Accept-Encoding',
  };
  const quiereGzip = COMPRIMIBLES.has(extension) && /\bgzip\b/.test(req.headers['accept-encoding'] ?? '');
  if (quiereGzip) {
    let comprimido = cacheGzip.get(archivo);
    if (!comprimido) {
      comprimido = await gzipAsync(await readFile(archivo));
      cacheGzip.set(archivo, comprimido);
    }
    res.writeHead(200, { ...cabeceras, 'content-encoding': 'gzip', 'content-length': comprimido.length });
    return res.end(req.method === 'HEAD' ? undefined : comprimido);
  }
  res.writeHead(200, { ...cabeceras, 'content-length': statSync(archivo).size });
  if (req.method === 'HEAD') return res.end();
  createReadStream(archivo).pipe(res);
}

async function servirEstatico(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return json(res, 405, { statusCode: 405, codigo: 'METODO_NO_PERMITIDO', message: 'Método no permitido.' });
  let ruta;
  try {
    ruta = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  } catch {
    return json(res, 400, { statusCode: 400, codigo: 'SOLICITUD_INVALIDA', message: 'La solicitud no es válida.' });
  }
  const archivo = path.join(RAIZ, path.normalize(ruta));
  if (!archivo.startsWith(RAIZ)) return json(res, 403, { statusCode: 403, codigo: 'PROHIBIDO', message: 'No tiene permisos para esta operación.' });
  if (existsSync(archivo) && statSync(archivo).isFile()) return servirArchivo(req, res, archivo);
  // Un archivo con extensión que no existe es un 404; una ruta de Angular recibe la aplicación.
  if (path.extname(ruta)) return json(res, 404, { statusCode: 404, codigo: 'NO_ENCONTRADO', message: 'El recurso solicitado no existe.' });
  return servirArchivo(req, res, path.join(RAIZ, 'index.html'));
}

// ───────────── servidor ─────────────
const servidor = http.createServer((req, res) => {
  const ruta = req.url ?? '/';
  if (ruta === '/healthz') return json(res, 200, { ok: true });
  if (ruta === PREFIJO_API || ruta.startsWith(`${PREFIJO_API}/`) || ruta.startsWith(`${PREFIJO_API}?`)) return redirigirHttp(req, res);
  servirEstatico(req, res).catch(() => (res.headersSent ? res.destroy() : json(res, 500, { statusCode: 500, codigo: 'ERROR_INTERNO', message: 'Ocurrió un error inesperado.' })));
});

servidor.on('upgrade', (req, socket, cabeza) => {
  if ((req.url ?? '').startsWith(`${PREFIJO_API}/`)) return redirigirSocket(req, socket, cabeza);
  socket.destroy();
});

if (!existsSync(path.join(RAIZ, 'index.html'))) {
  console.error(`No hay una UI compilada en ${RAIZ}. Ejecuta primero: npm run build`);
  process.exit(1);
}

servidor.listen(PUERTO, '0.0.0.0', () => {
  console.log(`UI en http://0.0.0.0:${PUERTO} · archivos: ${RAIZ}`);
  console.log(apiUrl ? `API → ${apiUrl.url.origin}${apiUrl.base}` : 'ADVERTENCIA: falta API_URL; la UI abre pero no podrá hablar con el servidor.');
});
