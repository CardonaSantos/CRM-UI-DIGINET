# Despliegue de la UI en Railway

La UI se compila (`npm run build`) y la sirve `tools/scripts/serve.mjs`: un servidor pequeño, sin dependencias, que
entrega la aplicación y **redirige `/api` al backend** (HTTP y WebSocket), igual que el proxy de desarrollo.
El navegador habla solo con este servidor, así que no hace falta CORS ni compilar la UI con la URL de cada cliente.

`railway.json` ya indica cómo compilar y arrancar. No uses `npx nx serve` en producción: es el servidor de desarrollo,
solo escucha en `localhost` y Railway no lo alcanza («Application failed to respond»).

## Variables del servicio de la UI

| Variable | Valor |
|---|---|
| `API_URL` | URL del servicio del backend. Con dominio público: `https://<servidor>.up.railway.app`. Por la red privada: `http://<servidor>.railway.internal:<PUERTO>` (el puerto del backend). Sin barra final |

`PORT` lo pone Railway. Si falta `API_URL`, la UI abre pero no puede hablar con el servidor (el log lo avisa y `/api`
responde 503 `API_NO_CONFIGURADA`). Cambiar `API_URL` solo requiere reiniciar, no recompilar.

## Comprobar

- `https://<ui>/healthz` responde `{"ok":true}`.
- `https://<ui>/api/` llega al backend (el servidor responde con su propio 404 o contenido).
- Entrar con el super administrador de la seed y cambiar su contraseña.

## Local, con la compilación de producción

```bash
npm run build
API_URL=http://localhost:3000 npm start
```

Para desarrollar con recarga: `npm run start:dev` (usa `apps/crm/proxy.conf.json`).
