# CRM NOVA UI — Guía de desarrollo contra el servidor refactorizado

> Escrita el 30-nov-2026 sobre `SERVER_CRM_NOVA` `7b1316f` (rama `refactorizaciones-hexagonales`) y esta UI en `c5db9d1`.
> Documento vivo: márcalo al cerrar cada paso.

## 0. Qué manda en cada cosa

| Tema | Fuente |
|---|---|
| Resumen de límites, carpetas y nomenclatura (se carga en cada chat) | `CLAUDE.md` (raíz) |
| Estructura, kit, estilo, responsividad | `guia-migracion-angular-crm-nova - copia.md` (raíz) |
| **Forma** de cada ruta: campos, validadores, roles, respuesta | [`docs/api/`](api/README.md), generado del código del servidor |
| **Reglas**: `codigo` de error, qué cambió, qué debe hacer la UI | `SERVER_CRM_NOVA/docs/cambios-contrato-ui.md` |
| Socket.IO y push | `SERVER_CRM_NOVA/docs/eventos-tiempo-real.md` |
| Cuándo usar página, drawer, diálogo y cada botón | [`guia-patrones-ui.md`](guia-patrones-ui.md) |
| Qué construir, en qué orden, estado y rutas por módulo | [`checklist-modulos.md`](checklist-modulos.md) |
| Detalle de pantallas y cuidados | este documento (§6) |

Ante una diferencia manda el servidor. La UI React sirve para saber **qué hacía** una pantalla, nunca para copiar sus llamadas.
Al actualizar el servidor: `node tools/scripts/gen-contrato-api.mjs` y revisar el diff de `docs/api/`.

## 1. Reglas de contrato que valen para toda pantalla

**Errores.** `{ statusCode, codigo, message, campos?: [{ campo, mensajes }], requestId }`.
Decidir con `codigo`, mostrar `message`, marcar inputs con `campos`, mostrar `requestId` en los 500.
502 = el router o un proveedor no respondió (reintentable).

**Listados.** `?page&limit&search&sortBy&sortDir&<filtros>` → `{ data, meta: { total, page, limit, totalPages } }`.

- La validación es **estricta**: un parámetro o campo no declarado responde 400. No enviar vacíos, `"TODOS"`, `empresaId`, `userId` ni `creadorId`.
- Solo ordenar por columnas si la ruta declara `sortBy`. Clientes y facturas **no** lo tienen (solo `sortDir`).
- Con paginación de servidor, el orden en cliente queda apagado (ordenaría solo la página).
- `limit` máximo 100. `search` máximo 255. Arreglos: parámetro repetido (`?estados=A&estados=B`).

**Fechas.** `YYYY-MM-DD` es un **día** de Guatemala (filtros, metas, contratos): se arma y se lee como texto local, nunca con `toISOString()` ni `new Date('YYYY-MM-DD')`. Los instantes llegan en ISO 8601.

**Edición (PATCH).** Enviar solo lo editado. `null` quita el dato; ausente lo conserva.

**Eliminar** es borrado lógico en casi todo. Si el listado trae `eliminable: false`, deshabilitar y ofrecer desactivar.

**Acciones sensibles** (`OperacionSensible` en `docs/api`): pedir la contraseña en un diálogo y enviarla en el body como `contrasenaActual` (**excepción:** `POST /pppoe-operaciones/:id/autorizar` usa `password`). Aprobar y reintentar en cobranza no declaran más cuerpo: se envía solo la contraseña. Marcar la petición con `passwordConfirmation()`. Un 401/403 ahí significa contraseña incorrecta: **no** cerrar sesión (`REAUTENTICACION_INVALIDA` llega como 403; el cambio de precio y de contraseña de usuario responden 401).

**Estado no editable.** Tickets: se cambia con `acciones`. Facturas: solo anular o reactivar. Cobranza del cliente: la calcula el servidor. Estado del cliente con PPPoE: bloqueado (`CLIENTE_ESTADO_DEPENDE_PPPOE`).

## 2. Reglas de UX de toda página

| Regla | Cómo |
|---|---|
| Filtros, búsqueda, página y orden en la URL | `injectUrlList` |
| Pestañas en la URL (`?tab=`) | `injectUrlTab`; cada pestaña carga sus datos al abrirse |
| Volver conserva filtros | `backLink` de `app-page` |
| Formulario con cambios: confirmar al salir | `injectUnsavedChanges` + `unsavedChangesGuard`; `[unsaved]` en drawer y diálogo |
| Móvil desde 360 px | `responsiveMode="cards"`, `meta.priority`, filtros en `appPageFilters` |
| Carga, vacío, mensajes, botones y hovers | [patrones](guia-patrones-ui.md) §3–7 |
| Sin título visible; la sección la marca el menú | `app-page` ya lo hace |
| Datos | `data-access/` del módulo: `models`, `api`, `queries`; invalidar al mutar |
| Permisos | `permissionGuard` en la ruta y `authz.can` en acciones; en tickets, los banderines del servidor |

## 3. Fase K — lo que falta antes de la primera pantalla

El kit de la Fase 1 está. **Fase K completa** (30-nov-2026): `npm run check` y `npm run e2e` pasan.

### Bloqueantes

| # | Estado | Qué | Detalle |
|---|---|---|---|
| K1 | ✅ 30-nov | Sesión completa | `AuthStore` + `SessionService` (§3.1) |
| K2 | ✅ 30-nov | Errores | `toApiError`, `describeError`, toast único, `serverFieldErrors` (§3.2) |
| K3 | ✅ 30-nov | Utilidades | `Paginated`, `ListQuery`, `toHttpParams`, `toPageQuery`, `toDayString`, `fromDayString`, `downloadBlob` |
| K4 | ✅ 30-nov | Error de fechas | un `YYYY-MM-DD` ya no se muestra como el día anterior |
| K5 | ✅ 30-nov | Estado en la URL | `injectUrlList`, `injectUrlState`, `injectUrlTab`, parsers `urlId`, `urlEnum`… |
| K6 | ✅ 30-nov | Salir con cambios | `injectUnsavedChanges`, `unsavedChangesGuard`, `[unsaved]` en `app-dialog` y `app-drawer` |
| K7 | ✅ 30-nov | Volver | `AppNavigationHistory`, ya conectado a `backLink` |
| K8 | ✅ 30-nov | Diálogos con dato | `AppConfirm.askReason()` y `askPassword()` |
| K9 | ✅ 30-nov | `app-number-input` | entero o decimal |

### 3.1 Sesión (cómo funciona el servidor y qué hace la UI)

| Servidor | UI |
|---|---|
| Access JWT de 20 min con `sid`; el guard consulta la sesión en BD en cada petición | renueva 30 s antes de vencer; ante un 401 renueva y reintenta una vez |
| Refresh opaco que rota en cada uso; reutilizarlo pasados 30 s **revoca la sesión** | una sola renovación en vuelo y candado `navigator.locks` entre pestañas |
| Sesión web: 3 días sin uso, 14 días como máximo | hay sesión mientras exista el refresh, aunque el access venciera |
| Rol, activo y empresa salen de la BD | el rol nuevo se ve al siguiente refresh |
| `POST /auth/logout` revoca access y refresh | `SessionService.logout()`; las demás pestañas se enteran |
| 401 sin distinguir "vencido" de "revocado" o "contraseña mala" | si el refresh responde 401, al login; red caída o 5xx conservan la sesión |
| Límites: login 5/min por correo, refresh 60/min, contraseña 10/min | 429 como advertencia |

Tokens en `localStorage` (`nova:sesion`): el servidor los entrega en el cuerpo, no en cookie.
Pendiente: `avatarUrl` no viene en el JWT; el perfil lo pedirá a `/usuarios/yo`.

### 3.2 Errores: qué ve el usuario

| Caso | Toast | Texto |
|---|---|---|
| 400, 404, 409, 413, 422, 429 | advertencia | `message` del servidor; con `campos`, `campo: mensaje` y además marcados en el input |
| 401, 403 | error | `message` |
| 5xx | error | `message` + código de soporte (`requestId`) |
| sin respuesta | error | "No se pudo conectar con el servidor" |

El criterio vive solo en `describeError` (`libs/shared/util`).
Ojo: en `VALIDACION`, muchos mensajes por campo llegan **en inglés** (los de class-validator por omisión); la validación del formulario debe evitar que el usuario llegue a verlos.

### 3.3 Cómo se aprovecha el servidor

- Búsqueda, filtros, orden y paginación en el servidor (`paginationMode="server"`); los filtros de la URL son los parámetros de la ruta.
- KPIs y bandejas desde `resumen` y `contadores`, no sumando en la UI.
- Botones desde `acciones`, `puedeEditar`, `puedeAsignar`, `eliminable`.
- Combos desde `opciones-filtro` y `/usuarios/opciones`.
- Decisiones por `codigo` (p. ej. ofrecer "recuperar" o "desactivar").
- Eventos de socket → invalidar queries, no mutar estado.
- Series del dashboard directo como `dataset` de ECharts.

### Antes del módulo que lo usa

| # | Qué | Lo pide | Dependencia nueva |
|---|---|---|---|
| K10 ✅ 4-dic | `app-datetime-picker` | instalaciones, desinstalaciones | no |
| K11 | Galería con miniaturas y visor; vista previa en `app-file-upload` | clientes, tickets, evidencias | no |
| K12 | Paginación o "cargar más" fuera de tablas | actividad de ticket, notificaciones | no |
| K13 | Campo secreto (revelar y copiar) | credenciales PPPoE y Wi-Fi | no |
| K14 | `SocketService` (`core/realtime`) | tickets, tracking, bandeja | `socket.io-client` |
| K15 | Campana de notificaciones en la barra superior | shell | no |
| K16 | `app-map` y selector de ubicación | clientes, instalaciones, tracking | `@angular/google-maps` + llave |
| K17 | Servicio de PDF o vista de impresión | boleta, factura, contrato | `pdfmake` o ninguna |
| K18 ✖ 5-dic | `app-rich-editor`: no hace falta, la plantilla es texto plano | — | no |
| K25 ✅ 1-dic | Retorno y migas en una sola barra (`app-page`, `app-crud-page`) | todo lo que no sea inicio (desde sectores) | no |

Cada pieza nueva: entrada en `/_design` y prueba. `app-data-table.ts` ya pasa las 250 líneas: no engordarlo con K5.

## 4. Permisos y menú: desajustes con el servidor

Los permisos son copia del React. Antes de cada módulo se alinean con los `Acceso` de `docs/api`.

| Hallazgo | Servidor | UI hoy |
|---|---|---|
| Lista y detalle de usuarios | `SUPER_ADMIN`, `ADMIN` | `usuarios.ver` también para `ADMIN` (1-dic, módulo 6; el coordinador no) |
| Acciones PPPoE | oficina (incluye `ADMIN`) | `ADMIN` sin permisos PPPoE; `OFICINA` sin suspender ni reactivar |
| Corte por zona, aprobar lote, tareas | `SUPER_ADMIN`, `ADMIN` | corte por zona: `facturacion-zona.corte` (1-dic, sin el coordinador). Faltan lotes y tareas |
| Cobranza (casos y lotes), historial y comunicaciones del cliente | todos menos técnico | no existen permiso ni menú |
| Editar usuarios, empresa, ejecutar tareas | `SUPER_ADMIN` | usuarios: `usuarios.crear`, `.editar` y `.contrasena` solo `SUPER_ADMIN` (1-dic). Faltan empresa y tareas |
| Plantillas de contrato | editar `SUPER_ADMIN`/`ADMIN`; leer oficina | un solo permiso de ver |

Menú: **quitar OLT** (retirado). **Bot, chats y galería no están en este servidor** (el React los pedía a un servidor de bot aparte); chats y galería salieron del menú el 5-dic. Faltan Cobranza, Facturación (facturas), Tareas programadas, Etiquetas y soluciones, Empresa.

## 5. Orden de trabajo

La lista, el estado y las rutas de cada módulo viven en [`checklist-modulos.md`](checklist-modulos.md).
Fase K (K1–K9) y dashboard hechos. Sigue: **catálogos y sistema** (empieza por sectores), clientes, tickets, cobro, operación y red, comunicación, reportes y crédito.

## 6. Módulos

"Detalle" apunta al archivo de `docs/api/`.

### 6.1 Catálogos

Sectores, etiquetas, soluciones y tipos de servicio se crean y editan en diálogo; el resto, en página (patrones §1).

| Pantalla (ruta UI) | Rutas del servidor | Cuidados |
|---|---|---|
| `/sectores` | `GET/POST /sector`, `GET/PATCH/DELETE /sector/:id`, `/sector/opciones-filtro`, `/ubicacion/departamentos`, `/ubicacion/municipios` | municipio depende de departamento; con clientes no cambia de municipio; nombres de municipio repetibles |
| `/servicios/internet` | `/servicio-internet` (+ `/:id`, `/:id/precio`, `/opciones-filtro`) | precio **fuera** del formulario: diálogo con clientes afectados y contraseña; al asignar, solo `ACTIVO` + el actual; eliminar solo si `eliminable` |
| `/servicios/adicionales` | `/servicio`, `/tipo-servicio` | sin `estado` al crear; los tipos solo se crean y listan |
| `/facturacion-zona` | `/facturacion-zona` (+ `/:id`, `/:id/corte`, `/opciones-filtro`) | formulario sin `diaCorte`; el corte es otra pantalla: sube un escalón a la vez, pide contraseña, un mes en solo lista (`corte.modoDesde`). `GET /:id` desde `a772a66`; sin `eliminable` |
| `/soporte/categorias` | `/ticket-etiqueta`, `/ticket-solucion` | selector en la barra; en soluciones el campo es `nombre`; eliminar solo oculta y crear el mismo nombre recupera |
| `/empresa` | `GET/PATCH /empresa`, `/empresa/resumen` | sin id ni crear; guardar solo `SUPER_ADMIN`; logos son URL |
| `/usuarios` | `/usuarios` (+ `activar`, `desactivar`, `restaurar`, `contrasena`) | no actuar sobre sí mismo; restaurar puede pedir otro correo |
| `/perfil` | `/usuarios/yo` (+ `contrasena`, `avatar`, `portada`), `/auth/sesiones` | JSON; imágenes aparte (`imagen`, 5 MB); apariencia y sesiones como pestañas |

Combos de técnico, cobrador y asesor: `GET /usuarios/opciones?roles=…`.
Detalle: `ubicacion`, `servicio`, `zona-facturacion`, `ticket-soporte`, `empresa`, `usuario`, `auth`.

### 6.2 Clientes

**Lista `/clientes`** — `GET /internet-customer/customer-to-table`.
URL: `page, limit, search, departamentoId, municipioId, sectorId, zonaId, estado, estadoCobranza, sortDir`.
`resumen` pinta KPIs que filtran por `estadoCobranza` (no por `estado`: un cliente puede estar activo y moroso). Columnas sin orden.

**Ficha `/clientes/:id?tab=`** — `GET /internet-customer/get-customer-details/:id`.
Pestañas: resumen · facturas y pagos · tickets (`GET /ticket-soporte?clienteId=&bandeja=TODOS`) · servicio y red · archivos · historial (`:id/historial-estado`) · comunicaciones (`:id/comunicaciones`). Historial y comunicaciones se ocultan al técnico.
Acciones: editar, excluir o incluir en el corte (motivo), generar factura (una o rango de meses), crear contrato (`POST /contrato-cliente`), eliminar (motivo y comentario opcionales; `CLIENTE_CON_ACCESO_VIGENTE`). Avisos si trae `eliminadoEn` o `exclusionCorte.excluido`.

**Alta `/clientes/nuevo` y edición `/clientes/:id/editar`**
Formulario por secciones: personales · ubicación · servicio y facturación · red · contrato · referencia.
Catálogos: planes, servicios, zonas, sectores, departamentos, municipios (`opciones-filtro`), asesores, routers (`GET /mikro-tik`).

- Alta (`create-new-customer`): obligatorios `nombre`, `ip`, `zonaFacturacionId`, `servicioWifiId`, `municipioId`, `departamentoId`, `servicesIds` (puede ser `[]`). Sin `empresaId`, `serviceId`, `userId`, `activateOnMk`. `estado`: `ACTIVO`, `PENDIENTE_ACTIVO`, `EN_INSTALACION`.
- Edición (`update-customer/:id`, carga con `get-customer-to-edit/:id`): solo `nombre` obligatorio. Sin `id`, `estadoCobranza`, `ip`, `gateway`, `mascara`. `sectorId: null` quita el sector. `estado` bloqueado con PPPoE. Con `CLIENTE_MODIFICADO`, recargar.
- `fechaFirma` siempre con hora o vacía (sin hora, el servidor la guarda un día antes).
- Archivos: `POST /media/batch` (multipart; sin `empresaId` ni `subidoPorId`).
- Contactos adicionales (1-dic, `cliente #3`): hasta 10 por cliente, además del teléfono principal y la referencia, que siguen en el cliente. En el alta viajan en `contactos` dentro del mismo POST; al editar se guardan al momento con `POST/PATCH/DELETE /internet-customer/:id/contactos`. `ActualizarClienteDto` acepta `contactos` pero lo ignora.
- Sin router (`mkSelected`) en el formulario: el acceso lo gestiona PPPoE. En la edición, IP, puerta de enlace, máscara y router se ven de solo lectura. El contrato y los archivos van en la ficha (8c).
- Ficha (3-dic): al pulsar un ticket se abre su página `/tickets/:id` (sustituye al panel lateral); «volver» regresa a la pestaña. Eliminar solo se ofrece al editar.
- Ficha: la ubicación se ve con un mapa incrustado en vista satélite y atajos a Google Maps; la cuenta PPPoE (usuario y estado, sin credenciales) llega en `cuentaPppoe` desde `cliente #4`.
- Coordenadas: un solo texto, como se copia de Google Maps; la UI lo separa en `coordenadas: [latitud, longitud]`.
- Eliminar: `motivo` y `comentario` son opcionales.

**Quitar respecto al React:** autorizar instalación, suspender y activar por IP, selector de estado de cobranza.
Detalle: `cliente`, `contrato-cliente`, `almacenamiento-media`, `facturacion`.

### 6.3 Tickets (cambió por completo)

Estados: `ABIERTA → EN_PROCESO → EN_REVISION → RESUELTA`, y `CANCELADA`. Nunca se borra ni se edita el estado.

**Lista `/tickets`**
- Bandejas como pestañas con contador (`/ticket-soporte/contadores`, mismos filtros): `ACTIVOS` (por defecto), `ABIERTOS`, `EN_PROCESO`, `EN_REVISION`, `RESUELTOS`, `CANCELADOS`, `TODOS`.
- URL: `bandeja, search, tecnicoIds, sinTecnico, sectorIds, etiquetaIds, prioridades, creadoPorId, creadoPorMi, asignadosAMi, fechaDe, desde, hasta, sortBy, sortDir, page, limit`.
- `search` **ignora la bandeja**: avisarlo en pantalla.
- Opciones de filtro: `/ticket-soporte/opciones-filtro`. `creadoPor: null` = bot. El orden de fijados lo pone el servidor.

**Detalle `/tickets/:id?tab=`** — `GET /ticket-soporte/:id`
- Botones solo desde `acciones`: `INICIAR`, `ENVIAR_REVISION`, `DEVOLVER`, `RESOLVER` (solución opcional, notas), `CANCELAR` (motivo), `REABRIR`. Rutas `POST :id/<accion>`.
- `puedeEditar` habilita título, descripción, prioridad, cliente y etiquetas; `puedeAsignar`, técnicos y fijar. Desde `ticket-soporte #6` todos los roles menos el técnico operan el ticket.
- Reloj con `tiempoTrabajado` (`minutos: null` = sin registro, no cero).
- Actividad (`:id/actividad`): una sola línea de tiempo de eventos y comentarios; `sortDir=asc` para chat. Editar, borrar comentario y quitar imagen según `puedeEditar` y `puedeEliminar`; mostrar "editado".
- Comentar: multipart `texto?` + `imagenes` (≤5, ≤8 MB, JPG/PNG/WebP).

**Crear: drawer desde la lista** (patrones §1) — `titulo` obligatorio; `descripcion, clienteId, prioridad, tecnicoId, apoyoIds, etiquetaIds, fijado, telefonoTemporal`. Sin `estado`, `userId`, `empresaId`. Asignar y fijar: ocultos al técnico.

**Boleta `/tickets/:id/boleta`** — `GET :id/boleta` (datos faltantes llegan `null`).
**Técnico `/tickets/tecnico`** — la misma lista (el servidor ya devuelve solo los suyos), diseñada primero para móvil.
**Conformidad** — `ticket-soporte-conformidad`: crear solicitud y firma del técnico. **No** hay enlace, QR ni firma pública; la firma del cliente es un flujo que aún no existe.
**Metas `/soporte/metas`** — `/ticket-meta` (días `YYYY-MM-DD`; cancelar, no borrar; avance y estado vienen calculados).
**Métricas** — `/ticket-metrica/resumen` y `/resueltos-por-dia?mes=YYYY-MM`.
**En vivo:** `ticket-soporte:estado-cambiado` y `:asignacion-cambiada` → invalidar queries.
Detalle: `ticket-soporte`, `ticket-soporte-conformidad`, `ticket-soporte-historial`, `ticket-soporte-metrica`.

### 6.4 Dashboard

| Bloque | Ruta | Gráfica (`dataset.source`) |
|---|---|---|
| KPIs | `/dashboard/resumen` | `app-stat-card` |
| Facturado vs. cobrado | `/dashboard/facturacion-mensual?meses=` | `meses` |
| Cobrado por método | `/dashboard/cobrado-por-metodo` | `metodos` (pastel), `meses` (apiladas) |
| Antigüedad de deuda | `/dashboard/deuda-antiguedad` | `tramos` |
| Clientes por plan | `/dashboard/clientes-por-plan` | `planes` + aviso `activosSinFacturar` |
| Por ubicación | `/dashboard/clientes-por-ubicacion?agrupar=` | `grupos` |
| Evolución de cartera | `/dashboard/evolucion-cartera` | `meses`, `connectNulls: false` |
| Operación | `instalaciones-mes`, `instalaciones-historicas`, `tickets-actividad`, `cobros` | — |
| Tickets en curso | `GET /ticket-soporte?bandeja=EN_PROCESO` y `EN_REVISION` | lista |
| Técnico `/tecnico/inicio` | `/dashboard/panel-tecnico` | — |

No sumar `activeClients` + `delinquentClients`. Todo el general se oculta al técnico. Pestañas por área, gráficas con `@defer`. Leer la skill de visualización antes de elegir colores. Detalle: `dashboard`.

### 6.5 Facturación y cobro

- **`/facturas`** — `/facturacion/facturacion-to-table` con `resumen`; filtros `zonaId, departamentoId, municipioId, sectorId, estado, search, sortDir`.
- **`/facturas/:id`** — `get-facturacion-with-payments/:id`; registrar pago (`create-new-payment`: `numeroBoleta` obligatorio en `DEPOSITO`, monto ≤ saldo, sin `cobradorId`); eliminar pago (motivo); editar (`montoPago, detalleFactura, fechaPagoEsperada, anulada`); eliminar factura (motivo; antes sus pagos); PDF (`factura-to-pdf/:id`).
- **`/facturas-eliminadas`** — `/factura-eliminacion`.
- **`/rutas-cobro`** — `GET/POST /ruta-cobro`, `GET/PATCH/DELETE /ruta-cobro/:id`, `/cerrar`, `/excel`. Elegir clientes con `get-customers-ruta`. La lista no trae clientes.
- **`/rutas-cobro/asignadas`** (móvil) — `rutas-cobros-asignadas`, `get-one-ruta-cobro/:id`, `create-new-payment-for-ruta`. Sin saldo a favor.
- **`/cobranza?tab=casos|lotes`** — casos (cancelar con motivo) y lotes (aprobar con contraseña, cancelar, excluir, reintentar). En vivo `cobranza:caso-cambiado`, `cobranza:lote-cambiado`.
Detalle: `facturacion`, `ruta-cobro`, `cobranza`.

### 6.6 Operación y red

- **Instalaciones** — lista, alta, detalle con pestañas (datos, técnicos, costos, evidencias, auditoría PPPoE). El alta lleva `acceso` anidado (`NUEVO` o `EXISTENTE`). Revisar `prealtaPppoe.estado = FALLIDA` y ofrecer reintento. Técnico: `mis-asignadas`, `:id/tecnica`, iniciar, completar.
- **Desinstalaciones** — `contexto-creacion/:clienteId`, autorizaciones (aprobar o rechazar), técnicos, costos, evidencias, transiciones. Al completar, refrescar la ficha del cliente.
- **PPPoE** — cuentas (suspender, reactivar, baja, provisionar, revelar, adopción), operaciones (autorizar, reintentar, **recuperar** ante `OPERACION_PPPOE_REQUIERE_RECUPERACION`), homologaciones (la ruta es `ppoe-perfil-homologacion`, con esa grafía), auditoría. 403 `PROHIBIDO` para técnico en acciones.
- **Routers** — `/mikro-tik` (no refactorizado: `empresaId` es obligatorio al crear).

Detalle: `cliente-instalacion`, `cliente-desinstalacion`, `pppoe-*`, `mikro-tik`. Estas rutas **tocan routers reales**: no probar en local sin sustitutos.

### 6.7 Comunicación y sistema

- **Campañas** — `send-massive-message` con `{ plantilla, idioma, clienteIds, imagenUrl? }` → 202; consultar avance mientras `EN_CURSO`; envíos por destinatario; reanudar. Destinatarios: `/internet-customer/whatsapp-campaing`.
- **Plantillas Meta** — `/whatsapp-template` paginado por cursor (`after = meta.siguiente`).
- **Plantillas de contrato** — `/contrato-plantilla`; documento: `/contrato-cliente/documento?instalacionId=&plantillaId=`.
- **Tracking `/tracking`** — `real-time-location/tracking/realtime`, `history`, `attendance/:id[/locations]`, `real-time/last-locations`; en vivo `tracking:ubicacion-actualizada` y `tracking:estado-cambiado`. La web no envía puntos.
- **Notificaciones** — `/notificaciones`, `contadores`, `leer`, `leer-todas`, descartar; `notificacion:creada`.
- **Tareas programadas** — `/tareas-programadas/ejecuciones`, `manuales`, `POST :tarea/ejecutar` (contraseña). **No ejecutar en local**: envían y facturan de verdad.

## 7. Definición de "hecho" por pantalla

- [ ] Contrato revisado en `docs/api/` y en las filas de `cambios-contrato-ui.md`
- [ ] `data-access` con modelos tipados, sin campos de más
- [ ] Solo kit; filtros, pestañas y página sobreviven a recargar y a volver
- [ ] Formularios: errores por campo y aviso al salir con cambios
- [ ] Roles probados; acciones ocultas según permiso o banderines
- [ ] 360 px y escritorio, claro y oscuro
- [ ] `npm run check` en verde

## 8. Decisiones del dueño pendientes

Ver también §16 de la guía de migración.

1. URL de producción del backend y origen publicado en `ORIGENES_PERMITIDOS`.
2. Bot, chats y galería: ¿se migran contra el servidor de bot (segunda URL base) o quedan en el React?
3. Alineación de permisos de §4.
4. PDF: `pdfmake` o impresión del navegador.
5. Mapas: Google Maps (llave) u otro.
6. Validación: la guía de migración pide Zod; no está instalado y el login usa los validadores de Signal Forms.
