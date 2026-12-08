# CRM NOVA — UI Angular

Interfaz nueva (Angular 22, Nx, Tailwind, spartan) de un ISP en producción. Responder en español, corto y claro.

## Leer antes de escribir código

- `docs/relevo.md` — dónde va el trabajo y cómo se trabaja (ritmo y pausas). **Léelo al empezar un chat y actualízalo al cerrar un módulo.**
- docs/checklist-modulos.md — orden de los módulos, estado, rutas del servidor y pasos de cada uno. **Léela al empezar un módulo y márcala al cerrarlo.**
- @docs/guia-desarrollo-ui.md — reglas de contrato, sesión, errores y detalle de cada pantalla.
- `guia-migracion-angular-crm-nova - copia.md` — arquitectura, kit, estilo y convenciones (§3–§13). Léela al crear un módulo o tocar el kit.
- @docs/guia-patrones-ui.md — **cuándo** usar página, drawer, diálogo y cada botón, con recetas. Obligatoria en toda pantalla.
- `docs/guia-dashboards.md` — jerarquía, rejilla, gráficas y tiempo real. Léela antes de cualquier dashboard, panel o métricas.
- `docs/api/<modulo>.md` — campos, validadores, roles y respuesta de cada ruta (generado; no editar a mano).

Si la guía de migración choca con las de patrones o desarrollo, mandan estas dos.
Cada módulo empieza revisándolo en el servidor y presentando rutas, pantallas y faltantes antes de escribir código.
Antes de construir cualquier vista: `git fetch` en `../SERVER_CRM_NOVA`, usar lo más reciente del remoto y verificar en su código las rutas, DTO y respuestas (regenerar `docs/api` con `node tools/scripts/gen-contrato-api.mjs`). Los documentos de este repo pueden estar desfasados.

## Límites

- **No hacer commits ni push** en este repo, salvo que el dueño lo pida en ese momento. Rama de trabajo `main`; `checkpoints` se mueve solo si lo pide.
- **`../SERVER_CRM_NOVA` es solo lectura.** No editar, no commitear, no pushear (y nunca tocar `main`). Se lee para saber cómo consumirlo: `docs/cambios-contrato-ui.md`, `docs/eventos-tiempo-real.md`, `src/`. No leer su `.env` ni levantarlo contra datos reales.
- El servidor manda en el contrato. El React (`../POS-UI`) solo sirve para saber qué hacía una pantalla.
- No instalar dependencias sin preguntar.

## Dónde va cada cosa

```
apps/crm                  shell: app.config.ts, app.routes.ts
libs/core/{auth,http,theme,layout}   sesión, permisos, interceptores, tema, menú (NAV)
libs/ui/*                 helm de spartan, PRIVADO del kit
libs/app                  kit @nova/app (único punto de UI); src/lib/{page,form,table,overlay,feedback,…}
libs/shared/util          TS puro: errores, parámetros, fechas, descargas
libs/shared/models        tipos compartidos (Paginated, ListQuery)
libs/features/<modulo>    un módulo del negocio; nunca importa otro feature
  src/index.ts            solo exporta <MODULO>_ROUTES
  src/lib/<modulo>.routes.ts
  src/lib/data-access/    <modulo>.models.ts · <modulo>.api.ts · <modulo>.queries.ts
  src/lib/pages/          <entidad>-list.page.ts · -detail.page.ts · -create.page.ts · -edit.page.ts
  src/lib/ui/             presentacionales y <entidad>.columns.ts
```

Crear un feature: comando en `README.md` ("Agregar una feature").

## Nomenclatura

- Selectores: `app-*` kit, `nv-<modulo>-*` features.
- Dominio en español (`Cliente`, `RutaCobro`), técnico en inglés (`api`, `queries`, `page`, `list`).
- `ClientesApi`, `clientesKeys`, `injectClientesList`, `injectCrearCliente`, `CLIENTES_ROUTES`.
- Tipos como los nombra el servidor: mismos nombres de campo, sin traducirlos.
- Rutas de la UI en español y kebab-case.

## Angular

Standalone, OnPush, zoneless, signals, `inject()`, `input()/output()/model()`, `@if/@for`, Signal Forms con los validadores de `@angular/forms/signals`. Componentes ≤ 250 líneas.

## Nada fijo en el código

- Sin colores, hex ni px arbitrarios: tokens y variantes del kit. Sin HTML interactivo nativo en features.
- La URL del backend sale de `API_BASE_URL`; las rutas se escriben solo en `*.api.ts`.
- Permisos desde `CRM_PERMISSION`; roles desde `RolUsuario`. Nunca textos de rol sueltos.
- Enums del servidor: un tipo en `*.models.ts` y un solo mapa de etiqueta y tono por enum.
- Moneda y fechas con `formatMoney` / `formatDate` / `formatDateTime`.
- Catálogos (zonas, planes, técnicos…) se piden al servidor; no se copian listas.
- Lo que el servidor calcula (`resumen`, `contadores`, `acciones`, `puedeEditar`, `eliminable`, totales) se usa tal cual.

## Datos, errores y sesión (ya resuelto: usarlo, no repetirlo)

- Estado del servidor solo con TanStack Query; claves por `xxxKeys`. Los componentes no inyectan `HttpClient`.
- Listados: `Paginated<T>`, `ListQuery`, `toHttpParams`, `toPageQuery`. Nunca enviar vacíos ni campos no declarados (400).
- Días `YYYY-MM-DD`: `toDayString` / `fromDayString`. Nunca `toISOString()` ni `new Date('YYYY-MM-DD')`.
- Errores: el interceptor ya muestra el toast con el `message` del servidor; **no** mostrar otro. Decidir por `toApiError(e).codigo`, nunca por el texto.
- Formularios: `catch (e) { return serverFieldErrors(this.f, e, alias) }` dentro de `submit()`.
- `skipErrorToast()` solo si la pantalla muestra el error de otra forma.
- Petición que lleva contraseña: `{ context: passwordConfirmation() }`; si no, un 401 por contraseña mala intentaría renovar la sesión.
- Rutas sin sesión: `publicRequest()`. Cerrar sesión: `SessionService.logout()`, no `AuthStore.logout()`.
- Descargas: `responseType: 'blob'` + `downloadBlob`.

## UX de toda página

Filtros, página y pestañas en la URL (`injectUrlList`, `injectUrlTab`); volver sin perderlos (`backLink`); confirmar al salir con cambios (`injectUnsavedChanges` + `unsavedChangesGuard`, `[unsaved]` en drawer y diálogo); motivo y contraseña con `AppConfirm`; funciona a 360 px. Editar un registro es siempre una página; la única excepción son los catálogos simples (1–3 campos), en diálogo.

Navegación: las pantallas de inicio no llevan retorno ni migas; todas las demás sí, en una sola barra y sin gastar alto (patrones §2).

Sin título visible: la sección la marca el menú (`title` de `app-page` va a la pestaña del navegador). Skeleton con la forma del contenido, vacío con su acción, un solo mensaje por suceso y botones con `[loading]`: patrones §3–7.

## Antes de dar algo por hecho

`npm run check` (y `npm run e2e` si cambió la sesión, el shell o el kit). Pieza nueva del kit: entrada en `/_design` y test.
