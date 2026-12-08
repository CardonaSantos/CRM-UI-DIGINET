# CRM NOVA UI — Checklist de módulos

> Qué falta construir, en qué orden y qué rutas del servidor consume cada módulo.
> Sacada de `SERVER_CRM_NOVA` `7b1316f` (`refactorizaciones-hexagonales`). Estado: ⬜ pendiente · ⏳ en curso · ✅ hecho.
> Detalle de pantallas y cuidados: [guía de desarrollo](guia-desarrollo-ui.md) §6. Forma de los datos: [`api/`](api/README.md).

## Cómo arrancar un módulo en un chat nuevo

Estado y forma de trabajo: [`relevo.md`](relevo.md). Pegar:

```
Lee docs/relevo.md. Vamos con el módulo <N. nombre> de docs/checklist-modulos.md.
Sigue CLAUDE.md, docs/guia-desarrollo-ui.md y docs/guia-patrones-ui.md.
Antes de escribir código revisa ese módulo en ../SERVER_CRM_NOVA (solo lectura) y dime
qué rutas vas a consumir, qué pantallas salen y qué falta en el kit. Espera mi visto bueno.
No hagas commits.
```

## Pasos de cada módulo

- [ ] **Servidor:** `git log` del servidor; si cambió desde `7b1316f`, correr `node tools/scripts/gen-contrato-api.mjs` y revisar el diff de `docs/api/`.
- [ ] Leer controlador, DTO, casos de uso y presenter del módulo, sus filas en `docs/cambios-contrato-ui.md` y sus eventos en `docs/eventos-tiempo-real.md`.
- [ ] Mirar en `../POS-UI` solo **qué hacía** la pantalla.
- [ ] Presentar: rutas, pantallas, piezas del kit que faltan y decisiones. Esperar visto bueno.
- [ ] Piezas del kit primero (entrada en `/_design` y test).
- [ ] Alinear permisos con el `Acceso` del servidor (guía §4) y las rutas en `NAV` y `app.routes.ts`.
- [ ] `data-access` (models, api, queries) → pantallas → tests.
- [ ] Definición de "hecho" (guía §7): URL, volver, formularios, roles, 360 px, claro y oscuro, carga, vacío y error.
- [ ] `npm run check` y `npm run e2e`.
- [ ] Marcar aquí el estado, anotar lo aprendido y actualizar [`relevo.md`](relevo.md). El dueño revisa antes del commit.

Datos que usan varios módulos (zonas, sectores, planes, técnicos, departamentos): un feature no importa otro, así que van en `libs/core/catalogs` (se crea con el primero que lo necesite).

## Resumen

| # | Módulo | Estado | Feature | Servidor (`src/modules/`) | Kit nuevo |
|---|---|---|---|---|---|
| 1 | Dashboard e inicio del técnico | ✅ | `dashboard` | `dashboard` | K19–K24, K14 |
| 2 | Sectores | ✅ | `sectores` | `ubicacion` | K25 |
| 3 | Categorías de soporte | ✅ | `soporte-categorias` | `ticket-soporte` | `app-segmented`, `appPageTabs` |
| 4 | Servicios | ✅ | `servicios` | `servicio` | — |
| 5 | Zonas de facturación | ✅ | `facturacion-zona` | `zona-facturacion` | — |
| 6 | Usuarios y perfil | ✅ | `usuarios` | `usuario`, `src/auth` | `app-image-upload`, `app-image-crop-dialog` |
| 7 | Empresa | ✅ | `empresa` | `empresa` | — |
| 8 | Clientes | ✅ 8a, 8b y 8c hechas y aprobadas (2-dic) | `clientes` | `cliente`, `contrato-cliente`, `almacenamiento-media` | K11, K13, K16 |
| 9 | Tickets | ✅ 9a, 9b y 9c aprobadas (3-dic) | `tickets` | `ticket-soporte*` | K11, K12, K14 |
| 10 | Metas y métricas de soporte | ✅ 10a y 10b aprobadas (3-dic); falta probar contra el servidor real | `soporte-metas` | `ticket-soporte-metrica` | — |
| 11 | Facturación | ✅ 11a, 11b, ajustes de la lista y 11c aprobadas (3-dic); falta probar contra el servidor real | `facturacion` | `facturacion` | K17 |
| 12 | Rutas de cobro | ✅ 4-dic aprobado | `rutas-cobro` | `ruta-cobro` | — |
| 13 | Cobranza | ✅ 13a y 13b aprobadas (4-dic); falta probar contra el servidor real | `cobranza` | `cobranza` | — |
| 14 | Instalaciones | ✅ 4-dic | `instalaciones` | `cliente-instalacion` | K10, K13 |
| 15 | Desinstalaciones | ✅ 4-dic | `desinstalaciones` | `cliente-desinstalacion` | K10 |
| 16 | PPPoE | ✅ 5-dic; falta probar contra el servidor y un router reales | `pppoe` | `pppoe-*` | K13 |
| 17 | Routers MikroTik | ✅ 5-dic; falta probar contra el servidor y un router reales | `routers` | `src/mikro-tik` | K13 |
| 18 | Plantillas de contrato | ✅ 5-dic; falta probar contra el servidor y plantillas reales | `contratos` | `contrato-cliente` | — |
| 19 | WhatsApp: campañas y plantillas | ✅ aprobada (7-dic) | `whatsapp` | `mensajeria-cliente` | — |
| 20 | Jornadas y ubicación | ✅ 20a y 20b aprobados y comiteados (7-dic) | `tracking` | `real-time-location` | K14, K16 |
| 21 | Notificaciones | ✅ 7-dic | `notificaciones` | `notificacion` | K12, K14, K15 |
| 22 | Tareas programadas | ✅ 7-dic | `tareas` | `tareas-programadas` | — |
| 23 | Reportes | ✅ 7-dic | `reportes` | `excel-reports` (los módulos `reports` y `generate-reports` se retiraron en el 25) | — |
| 24 | Créditos | ✅ 7-dic (24a, 24b y 24c) | `creditos` | `src/modules/credito` (hexagonal, `credito #1–#6`) | — |
| 25 | Reportes (refactor) | ✅ 8-dic: servidor `excel-reports #1–#9` (`8095d62` a `feb18c7`), rutas viejas retiradas; 9 pestañas aprobadas. No se hicieron créditos ni campañas de WhatsApp (decidido 8-dic). Falta probar contra el servidor y datos reales | `reportes` | `excel-reports` | — |

Descripción de las piezas K: guía §3 y patrones §11.

---

## 1. Dashboard e inicio del técnico

Rutas UI: `/inicio` (todos menos técnico) y `/tecnico/inicio`, en `libs/features/dashboard`.
Permisos `DASHBOARD_VER` y `DASHBOARD_TECNICO_VER`: ya coinciden con el servidor.
Contrato: [`dashboard.md`](api/dashboard.md). Antes de elegir gráficas y colores, cargar la skill `dataviz`.
Diseño: [guía de dashboards](guia-dashboards.md).

Decidido (30-nov-2026)
- Tickets del resumen: tipos, api, queries y etiquetas en `libs/core/tickets` (los reutiliza el módulo 9).
- Gráficas con paleta propia y validada, independiente del color de acento.
- El mapa de técnicos va en el módulo 20.
- Las cifras de cobranza enlazan a `/clientes?estadoCobranza=`; en el módulo 8 revisar si la lista excluye desinstalados como el dashboard.

**`/inicio?tab=`** (reparto de pestañas propuesto)

| Pestaña | Bloque | Ruta |
|---|---|---|
| `resumen` | KPIs de clientes y facturación del mes | `GET /dashboard/resumen` |
| | Rutas de cobro activas y mayores morosos | `GET /dashboard/cobros` |
| | Tickets activos | `GET /ticket-metrica/resumen` (`ahora`) |
| | Tickets en proceso y en revisión | `GET /ticket-soporte` (`bandeja=EN_PROCESO` y `EN_REVISION`) |
| `finanzas` | Facturado vs. cobrado | `GET /dashboard/facturacion-mensual` |
| | Cobrado por método | `GET /dashboard/cobrado-por-metodo` |
| | Antigüedad de deuda | `GET /dashboard/deuda-antiguedad` |
| `clientes` | Por plan y activos sin facturar | `GET /dashboard/clientes-por-plan` |
| | Por zona, sector o municipio | `GET /dashboard/clientes-por-ubicacion` |
| | Evolución de cartera | `GET /dashboard/evolucion-cartera` |
| `operacion` | Instalaciones del mes | `GET /dashboard/instalaciones-mes` |
| | Historial de instalaciones | `GET /dashboard/instalaciones-historicas` |
| | Actividad de tickets | `GET /dashboard/tickets-actividad` |

**`/tecnico/inicio`** (móvil primero): `GET /dashboard/panel-tecnico`.

Cuidados
- `/dashboard/*` responde 403 al técnico, salvo `panel-tecnico`.
- No sumar `activeClients` y morosos: un cliente activo puede estar moroso.
- `evolucion-cartera`: solo meses cerrados; sin foto llega todo `null` (hueco, `connectNulls: false`). Puede estar vacía.
- `cobrado` (dinero recibido en el mes) no es lo mismo que `pagado` (de las facturas del periodo): etiquetar distinto.
- `tickets-actividad`: `desde`/`hasta` en `YYYY-MM-DD`; error `DASHBOARD_RANGO_INVALIDO`.
- Filtros (`meses`, `preset`, `agrupar`) y pestaña en la URL.
- Cada bloque carga, falla y queda vacío por separado (patrones §4–5); pestañas y gráficas diferidas.
- En vivo (cuando exista K14): `facturacion:cambiada`, `ruta-cobro:cambiada`, `ticket-soporte:estado-cambiado`.
- `echarts-setup.ts` registra barras, líneas y `dataset` (sin pastel ni medidor).

- [x] K19 tarjeta KPI clicable
- [x] K20 conservar datos si falla una actualización
- [x] K21 lista corta con enlace
- [x] K22 paleta de gráficas
- [x] K23 ancho por columnas en `app-grid`
- [x] K24 grupo de cifras en una tarjeta
- [x] Formatos: duración en minutos y mes `YYYY-MM`
- [x] K14 tiempo real (`@nova/core/realtime`). Si el servidor rechaza el handshake, Socket.IO no reintenta solo (su documento dice que sí): lo hace `RealtimeService`
- [x] `data-access` del dashboard
- [x] Pestañas resumen · finanzas · clientes · operación
- [x] Inicio del técnico
- [x] Reemplazar `WelcomePage`
- [x] Resumen con barra de proporción y dos gráficas de tendencia (pedido del dueño, 1-dic)
- [ ] Probar contra el servidor con datos de prueba y por rol (solo se probó con datos simulados), incluido el tiempo real

Campos que llegan y no se pintan (pedirlos si hacen falta)
- `deuda-antiguedad`: facturas y clientes de cada tramo.
- `clientes-por-ubicacion`: deuda de cada grupo (solo la total).
- `facturacion-mensual` y `cobrado-por-metodo`: pagos y facturas de cada fila (solo totales).
- `evolucion-cartera`: totales, al día, pago pendiente, en instalación y conteos de clientes con deuda.
- `tickets-actividad`: prioridades de cada punto y cifras del periodo anterior (solo la variación).
- `ticket-metrica/resumen`: detalle por técnico (módulo 10).

## 2. Sectores

`/sectores` · catálogo simple (diálogo, `app-crud-page`), en `libs/features/sectores`. Departamentos y municipios en `libs/core/catalogs`.
- `GET /sector`, `POST /sector`, `PATCH /sector/:sectorId`, `DELETE /sector/:sectorId`
- `GET /ubicacion/departamentos`, `GET /ubicacion/municipios?departamentoId=`
- Sin uso: `GET /sector/:sectorId` (la fila trae lo mismo) y `GET /sector/opciones-filtro` (la pedirá clientes, en `core/catalogs`).

Decidido (1-dic-2026)
- "Volver" en una lista del menú: página anterior, o inicio. Migas `Inicio / Sectores`.
- Permisos: `sectores.ver` para ver y gestionar (el servidor lo deja a cualquier sesión).
- Clic en la fila edita; orden inicial por nombre; sin exportar.
- La cifra de clientes enlaza a `/clientes?sectorId=` (módulo 8).

- [x] K25 retorno, migas, filtros y acciones en una barra
- [x] `app-crud-page`: retorno, filtros, filas clicables y acción en el vacío
- [x] Motivo en opción de menú deshabilitada (`hint`) y cifra enlazada (`numberColumn` con `link`)
- [x] `data-access`, pantalla, diálogo y pruebas
- [ ] Probar contra el servidor con datos de prueba (solo se probó con datos simulados)

## 3. Categorías de soporte

`/soporte/categorias?tab=etiquetas|soluciones` · dos catálogos en diálogo, en `libs/features/soporte-categorias`.
- `GET /ticket-etiqueta`, `POST /ticket-etiqueta`, `PATCH /ticket-etiqueta/:etiquetaId`, `DELETE /ticket-etiqueta/:etiquetaId`
- `GET /ticket-solucion`, `POST /ticket-solucion`, `PATCH /ticket-solucion/:solucionId`, `DELETE /ticket-solucion/:solucionId`

Decidido (1-dic-2026)
- Etiquetas / Soluciones: selector en la misma barra que las migas (en móvil, línea propia).
- Permisos: `soporte.categorias.ver` para ver y gestionar (el servidor lo deja a cualquier sesión "hasta que el dueño defina los permisos").
- Clic en la fila edita; orden inicial por nombre; sin exportar.
- La cifra de tickets de una etiqueta enlaza a `/tickets?etiquetaIds=&bandeja=TODOS` (módulo 9). La de soluciones no: la lista de tickets no filtra por solución.

Del servidor
- Eliminar solo oculta: siempre se puede y los tickets la conservan.
- Crear un nombre eliminado la recupera (en soluciones, con la descripción nueva). Renombrar hacia un nombre eliminado responde 409.
- `*_NOMBRE_DUPLICADO` llega sin `campos`: se marca en "Nombre" desde la UI.

- [x] `app-segmented` y hueco `appPageTabs` en `app-page` (en `/_design` y con prueba)
- [x] `data-access`, pantalla, diálogos y pruebas
- [ ] Probar contra el servidor con datos de prueba (solo se probó con datos simulados)

## 4. Servicios

`/servicios/internet` y `/servicios/adicionales` (cada una con `nuevo` y `:id/editar`), en `libs/features/servicios`.
- `GET /servicio-internet`, `POST /servicio-internet`, `GET /servicio-internet/opciones-filtro`, `GET /servicio-internet/:planId`, `PATCH /servicio-internet/:planId`, `PATCH /servicio-internet/:planId/precio`, `DELETE /servicio-internet/:planId`
- `GET /servicio`, `POST /servicio`, `GET /servicio/opciones-filtro`, `GET /servicio/:servicioId`, `PATCH /servicio/:servicioId`, `DELETE /servicio/:servicioId`
- `GET /tipo-servicio`, `POST /tipo-servicio`
- Sin uso: las dos `opciones-filtro` (las pedirá clientes, en `core/catalogs`).

Decidido (1-dic-2026)
- Clic en la fila abre la edición: no hay página de detalle. El uso del plan va en la edición.
- Precio del plan: un solo diálogo con precio actual, precio nuevo, clientes afectados y contraseña.
- Tipos de servicio: "Nuevo tipo" junto al campo del formulario, sin pantalla propia.
- Permisos: `servicios.ver` para ver y gestionar, también el precio (el servidor lo deja a cualquier sesión). Oficina no lo tiene.
- Orden inicial por nombre; sin exportar.

Del servidor
- Eliminar solo si nunca se usó (`eliminable`); si no, desactivar.
- El precio de un plan solo cambia por su ruta y pide contraseña; el de un adicional se edita normal.
- Los tipos solo se crean y listan.
- Los nombres no se repiten entre los no eliminados; `*_NOMBRE_DUPLICADO` llega sin `campos`.
- La lista de clientes no filtra por plan ni por servicio: la cifra va sin enlace.

- [x] `data-access`, listas, altas, ediciones, diálogos y pruebas
- [ ] Probar contra el servidor con datos de prueba (solo se probó con datos simulados), incluida la contraseña equivocada al cambiar un precio

## 5. Zonas de facturación

`/facturacion-zona`, `/nueva`, `/:id/editar`, `/:id/corte` · librería `zonas-facturacion`.
- `GET /facturacion-zona`, `GET /facturacion-zona/:zonaId`, `POST /facturacion-zona`, `PATCH /facturacion-zona/:zonaId`, `PATCH /facturacion-zona/:zonaId/corte`, `DELETE /facturacion-zona/:zonaId`
- Sin usar todavía: `GET /facturacion-zona/opciones-filtro` (combos; irá en `core/catalogs`).

Decisiones
- `GET /:zonaId` se agregó al servidor a pedido del dueño (`a772a66`, `zona-facturacion #6`, subido el 1-dic).
- Clic en la fila: la edición. La ficha de edición muestra el corte vigente y el uso.
- Permisos: `facturacion-zona.ver` para ver y editar; `facturacion-zona.corte` (nuevo) solo super administrador y administrador, como el servidor.
- Corte en página propia; al guardar pide la contraseña (`askPassword`). Un rechazo `ZONA_FACTURACION_*` cierra el diálogo; una contraseña mala lo deja abierto.
- Una zona nueva nace con los avisos apagados.

Del servidor
- El modo sube de a uno y baja a cualquiera; de solo lista se sube tras un mes. La UI copia esas dos reglas para explicarlas (`ui/corte-form.ts`); las plantillas de WhatsApp solo las sabe el servidor.
- No envía `eliminable`: se deshabilita con clientes o facturas; el rechazo por clientes eliminados llega por toast.
- Días de recordatorio `null` en zonas anteriores: no se obligan al editar. Ningún dato admite `null` en el `PATCH`.

- [x] `data-access`, lista, alta, edición, corte y pruebas
- [x] Servidor: el corte ya comprueba la contraseña (`zona-facturacion #7`, 1-dic); aprobar y reintentar lotes, `cobranza #4`, ahora piden `{ contrasenaActual }`
- [ ] Probar contra el servidor con datos de prueba (solo se probó con datos simulados)

## 6. Usuarios y perfil

`/usuarios` y `/perfil?tab=datos|apariencia|sesiones`.
- `GET /usuarios`, `POST /usuarios`, `GET /usuarios/opciones`, `GET /usuarios/:usuarioId`, `PATCH /usuarios/:usuarioId`, `DELETE /usuarios/:usuarioId`
- `PATCH /usuarios/:usuarioId/contrasena`, `POST /usuarios/:usuarioId/activar`, `POST /usuarios/:usuarioId/desactivar`, `POST /usuarios/:usuarioId/restaurar`
- `GET /usuarios/yo`, `PATCH /usuarios/yo`, `PATCH /usuarios/yo/contrasena`, `PUT /usuarios/yo/:imagen`, `DELETE /usuarios/yo/:imagen`
- `GET /auth/sesiones`, `DELETE /auth/sesiones/:id`, `POST /auth/sesiones/cerrar-otras`

Ya hechas en la sesión: `POST /auth/login-user`, `POST /auth/refresh`, `POST /auth/logout`. Sin uso previsto: `GET /auth/profile`, `POST /auth/reautenticar`.
Sin usar todavía: `GET /usuarios/opciones` (combos de técnico, cobrador y asesor; irá en `core/catalogs` con el primer módulo que lo pida).

Una librería, dos rutas del shell: `USUARIOS_ROUTES` (`/usuarios`, `/nuevo`, `/:id/editar`) y `PERFIL_ROUTES` (`/perfil?tab=datos|apariencia|sesiones`).

Decisiones
- Clic en la fila: la edición (no hay detalle aparte). La ficha de edición muestra estado, rol, sesiones abiertas y las acciones como botones.
- Permisos: `usuarios.ver` (super administrador y **administrador**, como el servidor; el coordinador no lo hereda), `usuarios.crear`, `usuarios.editar` (editar, activar, desactivar, eliminar, restaurar) y `usuarios.contrasena` (nuevos), estos tres solo super administrador. El administrador ve la lista y la ficha con el formulario bloqueado.
- Cambiar la contraseña de otro: diálogo (contraseña de quien actúa + nueva + repetirla), con `passwordConfirmation()`. Una contraseña mala (401) lo deja abierto. La propia se cambia en el perfil.
- Eliminar, desactivar y restaurar piden confirmación; restaurar con `USUARIO_CORREO_EN_USO` abre un diálogo para elegir otro correo.
- No se ofrece lo que el servidor rechaza: la propia cuenta no se desactiva, elimina ni cambia de rol, y no se le cambia la contraseña desde la lista (`USUARIO_ACCION_SOBRE_SI_MISMO`). `USUARIO_ULTIMO_SUPER_ADMIN` solo llega por toast.
- Perfil: foto y portada se suben o quitan al momento con `app-image-upload` (nuevo en el kit, con prueba y entrada en `/_design`), fuera de "Guardar cambios".
- Toda imagen se encuadra antes de subirse: `app-image-crop-dialog` (diálogo en escritorio, hoja inferior en móvil; arrastrar, zoom, rueda y teclado; sin dependencias, con canvas) devuelve un WebP recortado (512 px la foto, 1600×400 la portada). Cancelar no cambia lo que había. `app-image-upload` lo usa por omisión (`[crop]="false"` para no recortar).
- Sesiones: el navegador se lee del `userAgent`; la sesión actual no se cierra desde aquí (para eso está "Cerrar sesión").

Del servidor
- El servidor no deja ver ni cerrar las sesiones de otro usuario: solo el contador `sesionesActivas` en su ficha.
- Cambiar la contraseña cierra todas las sesiones del afectado; la propia cierra las demás y conserva la actual.
- La foto del encabezado sigue saliendo del token (`avatar`, que el servidor no manda): el perfil sí muestra la de `/usuarios/yo`. Pendiente: avatar en la barra superior.
- El validador de correo de los formularios rechaza letras con acento (también lo haría el servidor).

- [x] `data-access`, lista, alta, edición, perfil, sesiones y pruebas
- [ ] Probar contra el servidor con datos de prueba (solo se probó con datos simulados), incluidas la contraseña mala, la subida de imágenes y el rol de administrador

## 7. Empresa

`/empresa` · guardar solo `SUPER_ADMIN`.
- `GET /empresa`, `GET /empresa/resumen`, `PATCH /empresa`
- [x] Página única `/empresa` (sin lista, alta ni detalle): datos, tres logos con vista previa, solo lo cambiado, `null` para quitar un dato, 409 `EMPRESA_NOMBRE_EN_USO` en el campo
- [x] Permiso `empresa.editar` (solo `SUPER_ADMIN`); `ADMIN`, coordinador y oficina la ven en solo lectura. Entrada «Empresa» en el menú
- Decisión: los logos son **direcciones web** (el servidor no sube archivos aquí), con vista previa. No se usa `/empresa/resumen`: el encabezado sigue fijo en «NOVA CRM» (queda por decidir con el avatar de la barra)
- [ ] Probar contra el servidor con datos de prueba (solo se probó con datos simulados)

## 8. Clientes

`/clientes`, `/clientes/nuevo`, `/clientes/:id?tab=`, `/clientes/:id/editar`. Conviene partirlo: lista → alta y edición → ficha.
- **8a ✅ 1-dic (lista `/clientes`, pendiente de revisión del dueño):** KPIs de `resumen` que enlazan a la lista filtrada; 8 columnas por defecto y 17 más en «Columnas» (se recuerdan por usuario); filtros en la URL (zona, estado, cobranza, saldo y, en «Más filtros», ubicación, plan, router, asesor, exclusión del corte y PPPoE); menú «⋯» con excluir/incluir en el corte y eliminar (motivo ≥ 5). Sin clic en fila ni «Nuevo cliente» hasta 8b/8c.
- Servidor ampliado (`cliente #1`, `59e5acc`): la tabla trae `saldoPendiente`, `facturasPendientes`, zona con días de pago/factura/corte, `asesor`, `router`, `excluidoDelCorte`, `cuentaPppoe` y los filtros `servicioInternetId`, `routerId`, `asesorId`, `conSaldo`, `excluidoCorte`, `pppoe`.
- Kit: `hidden` en las columnas (empiezan ocultas) y catálogos compartidos de zonas, sectores, planes, usuarios y routers en `@nova/core/catalogs`.
- **8b ✅ 1-dic (alta `/clientes/nuevo` y edición `/clientes/:id/editar`, pendiente de revisión del dueño):** formulario por secciones (datos y referencia · ubicación · servicio y facturación · contactos adicionales). Coordenadas en un solo campo, como se copian de Google Maps. Aviso fijo de que crear genera la primera factura. Al editar: solo se envía lo cambiado, IP, router y cobranza se muestran de solo lectura (los gestiona PPPoE y el servidor), y los contactos se guardan al momento. «Nuevo cliente» en la lista y «Editar» en el menú «⋯». Eliminar: motivo opcional (kit: `optional` en `askReason`). Sin router (`mkSelected`) ni contrato ni archivos: el contrato se hace en la ficha (8c).
- Servidor (`cliente #3`, `7ea8e04`): tabla `ClienteContacto` (migración `20261201010000_cliente_contactos`, máx. 10 por cliente), rutas `GET/POST /internet-customer/:id/contactos` y `PATCH/DELETE …/:contactoId`, `contactos` en la ficha y en la edición, y `contactos?` en el alta. Quedan en el cliente el teléfono y la referencia. Ojo: `ActualizarClienteDto` hereda `contactos` pero el servidor lo ignora al editar: se usan las rutas propias.
- **8c-1 ✅ 1-dic (ficha `/clientes/:id`, pendiente de revisión del dueño):** resumen siempre visible (estado, cobranza, saldo), avisos de eliminado y excluido del corte, pestañas Resumen y Red (solo muestra lo que existe; Wi-Fi oculto con ojo y copiar), acciones Editar, Generar factura (un mes o rango), Excluir/Incluir en el corte y Eliminar. La IP solo se muestra: no se cambia desde la ficha (decisión del dueño, 2-dic). Clic en la fila de la lista abre la ficha. Kit: `app-secret-value`.
- **8c-2 ✅ 1-dic (pendiente de revisión del dueño):** pestañas Facturas (tarjeta de resumen y tabla con el saldo calculado de cada factura), Tickets (tabla; al pulsar una fila, drawer con detalle y comentarios), Archivos (galería con carrusel, pantalla completa, título y descripción; solo lectura), Historial (línea de tiempo paginada) y Comunicaciones (filtro por estado en el servidor); Historial y Comunicaciones se ocultan al técnico. Kit nuevo: `app-icon-badge` y `app-gallery`. Lo visual del kit (animaciones, estilo de componentes) se retoca después, por decisión del dueño. **Ubicación (2-dic):** en «Resumen», tarjetas de dirección, zona y coordenadas, mapa de Google incrustado (`app-map`, sin llave ni dependencia; para varias marcas o rutas dentro de la app hará falta `@angular/google-maps` y llave, K16) y atajos «Ver en Maps» e «Iniciar ruta». Las cifras de Facturas y Tickets van en una franja compacta. **PPPoE en «Red»:** la UI ya muestra usuario y estado de la cuenta (sin credenciales) cuando la ficha los trae; falta que el servidor los mande (`cliente #4`, diff presentado, pendiente de commit).
- [ ] Pendiente de la ficha: crear contrato y documento (con instalaciones/plantillas), subir y quitar archivos del cliente, registrar un pago (módulo de facturas) · [ ] probar la ficha contra el servidor real · [ ] probar contra el servidor real (las consultas nuevas y la migración solo se revisaron por tipos). Al editar no se puede prellenar el asesor: la edición no lo devuelve.
- `GET /internet-customer/customer-to-table`, `GET /internet-customer/get-customer-details/:id`, `GET /internet-customer/get-customer-to-edit/:id`
- `POST /internet-customer/create-new-customer`, `PATCH /internet-customer/update-customer/:id`, `DELETE /internet-customer/delete-one-customer/:id`
- `GET /internet-customer/:id/historial-estado`, `GET /internet-customer/:id/comunicaciones`
- `POST /internet-customer/:id/exclusion-corte`, `DELETE /internet-customer/:id/exclusion-corte`, `PATCH /customer-network-config/update-ip-mk` (solo guarda la IP en la base: no toca el router)
- `POST /contrato-cliente`, `POST /media/batch`, `POST /media/delete`

## 9. Tickets

`/tickets`, `/tickets/tecnico`, `/tickets/:id?tab=`, `/tickets/:id/boleta`. Crear en drawer.

### Plan aprobado el 2-dic (servidor `92d39b5`)

| Entrega (pausa entre cada una) | Contenido |
|---|---|
| **9a** ✅ aprobada 3-dic | `/tickets` por bandejas con contadores; filtros en la URL; aviso de que la búsqueda mira todos los estados; alta en drawer avisando el WhatsApp; `/tickets/tecnico` (la misma lista, móvil primero); tiempo real |
| **9b** ✅ aprobada 3-dic | `/tickets/:id?tab=actividad|cliente`: resumen, reloj de `tiempoTrabajado`, botones según `acciones`; resolver en drawer, cancelar con motivo; actividad y comentarios (≤5 imágenes, ≤8 MB, JPG/PNG/WebP), editar y borrar según el servidor; pestaña Cliente; `/tickets/:id/editar` |
| **9c** boleta y conformidad | `/tickets/:id/boleta`; solicitud de conformidad y firma del técnico (la firma del cliente no existe en el servidor) |

**Reglas del servidor (`ticket-soporte #6`):** todos los roles menos el técnico editan, asignan, devuelven, resuelven, cancelan, reabren y borran comentarios ajenos; el técnico solo inicia y envía a revisión los suyos; conformidad abierta a cualquier sesión; el detalle trae `acciones`, `puedeEditar`, `puedeAsignar` y `tiempoTrabajado`; la lista ignora `bandeja` al buscar; `get-customers-to-ticket` devuelve **todos** los clientes, sin búsqueda.

**Decidido (2-dic)**
- Confirmar antes de guardar en todo, menos al enviar un comentario nuevo.
- El técnico solo ve «Tickets asignados» en el menú (sin `tickets.ver`) y no crea tickets desde la UI.
- Boleta con la impresión del navegador, sin `pdfmake`. Conformidad dentro de 9c.

**9a, lo construido:** librería `tickets`; contadores, opciones y alta en `@nova/core/tickets`; clientes para el combo en `core/catalogs`. Kit: `[limit]` en los combobox, contador en `app-segmented` y «—» en celdas de texto vacías. Sin clic en la fila hasta 9b.
**Ajuste pedido al aprobar 9a (3-dic):** la lista, más estética: celdas de dos líneas (número, etiquetas y contadores bajo el título; sector bajo el cliente), técnico con avatar, fecha y hora apiladas; «Sector» y «Etiquetas» ocultas por defecto.

**9b, lo construido:** `/tickets/:id` (resumen con reloj, botones desde `acciones`, resolver en drawer, cancelar con motivo, pestañas Actividad y Cliente) y `/tickets/:id/editar` (solo lo cambiado, según `puedeEditar` y `puedeAsignar`). Actividad: 30 por tanda, de lo más reciente hacia atrás con «Ver anteriores»; comentar sin confirmación; editar, eliminar y «Quitar fotos» según el servidor. En la ficha del cliente, la fila del ticket abre su página (el panel lateral se quitó al revisar 9b, 3-dic). El drawer de alta pasó a `size="wide"`. Kit: `app-activity-feed`, `removable` en `app-gallery`, miniaturas y `compact` en `app-file-upload`, `formatTime`. Menú: el detalle ilumina «Tickets asignados» al técnico (`tambien` en `NAV`).
- [ ] Probar contra el servidor con datos de prueba (solo se probó con datos simulados): alta y su WhatsApp, cada acción de estado, comentario con fotos reales (las del teléfono pueden pasar de 8 MB), tiempo real y cuánto tarda la lista completa de clientes
- [ ] Los comentarios no emiten evento en vivo: se ven al volver a la ventana o tras una acción

**9c, lo construido (3-dic):** `/tickets/:id/boleta` (hoja con empresa, cliente, trabajo y firmas; «Imprimir» usa el navegador) y pestaña «Conformidad» en el detalle (solicitar, firma del técnico asignado en pantalla, ciclos anteriores, desde `…/tickets/:ticketId/historial`). Solo se ofrece solicitar con técnico principal: sin él nadie podría firmar. `ticket-soporte #7` (autorizado y subido, `09edd93`): foto del técnico en la lista. Fechas del resumen plegadas en el teléfono. Kit: `app-signature-pad`, `app-signature-image`, `app-print-sheet`.
- [ ] La firma del cliente no existe en el servidor: la conformidad no puede pasar de «Pendiente» desde esta UI
- [ ] Probar contra el servidor: solicitar, firmar (subida real) e imprimir la boleta desde un teléfono

### Rutas

- `GET /ticket-soporte`, `POST /ticket-soporte`, `GET /ticket-soporte/contadores`, `GET /ticket-soporte/opciones-filtro`
- `GET /ticket-soporte/:ticketId`, `PATCH /ticket-soporte/:ticketId`, `GET /ticket-soporte/:ticketId/actividad`, `GET /ticket-soporte/:ticketId/boleta`
- `POST /ticket-soporte/:ticketId/iniciar`, `POST /ticket-soporte/:ticketId/enviar-revision`, `POST /ticket-soporte/:ticketId/devolver`, `POST /ticket-soporte/:ticketId/resolver`, `POST /ticket-soporte/:ticketId/cancelar`, `POST /ticket-soporte/:ticketId/reabrir`
- `POST /ticket-soporte/:ticketId/comentarios`, `PATCH /ticket-soporte/:ticketId/comentarios/:comentarioId`, `DELETE /ticket-soporte/:ticketId/comentarios/:comentarioId`, `DELETE /ticket-soporte/:ticketId/comentarios/:comentarioId/imagenes/:imagenId`
- `GET /internet-customer/get-customers-to-ticket`
- Conformidad: `POST /ticket-soporte-conformidad/tickets/:ticketId`, `POST /ticket-soporte-conformidad/:conformidadId/firma-tecnico`, `GET /ticket-soporte-conformidad/:conformidadId`, `GET /ticket-soporte-conformidad/tickets/:ticketId/actual`, `GET /ticket-soporte-conformidad/tickets/:ticketId/historial`
- Historial (la actividad del ticket ya lo trae; usar solo si hace falta una vista de auditoría): `GET /ticket-soporte-historial`, `GET /ticket-soporte-historial/ticket/:ticketId`, `GET /ticket-soporte-historial/:id`

## 10. Metas y métricas de soporte

`/soporte/metas` · metas en página; cancelar, no borrar. Dos entregas, con revisión entre ambas.

Decidido (3-dic):
- Acceso: todos los roles menos el técnico, también en el servidor (`ticket-soporte-metrica #3`, subido el 3-dic).
- Meta solo para usuarios con rol técnico. El técnico no ve sus metas por ahora.
- Gráfica diaria (10b): barra con el total real del día, reparto al pasar el mouse y filtro por técnico (apilar contaría dos veces un ticket compartido).
- Sin pantalla de detalle: la lista muestra todo y la fila abre la edición (una cancelada solo se mira).

- [x] 10a (3-dic): `libs/features/soporte-metas`; lista con filtros en la URL, alta, edición y cancelación. Meta encimada: se marca en el primer día.
- [x] 10b (3-dic): vista Métricas (`?tab=metricas`): mes (`?mes=`), situación de hoy, resueltos por día (filtro `?tecnico=`) y tabla por técnico. Cada bloque carga y falla por separado.
- [x] Pestañas por estado con total (`GET /ticket-meta/contadores`, `ticket-soporte-metrica #5`) y foto del técnico (`#4`).
- [ ] Probar contra el servidor real: crear, encimar, editar, cancelar y avance al resolver un ticket.

- `GET /ticket-meta`, `GET /ticket-meta/contadores`, `POST /ticket-meta`, `GET /ticket-meta/:metaId`, `PATCH /ticket-meta/:metaId`, `POST /ticket-meta/:metaId/cancelar`
- `GET /ticket-metrica/resumen`, `GET /ticket-metrica/resueltos-por-dia`

## 11. Facturación

`/facturas`, `/facturas/:id`, `/facturas-eliminadas`. Registrar pago en drawer.

Decidido (3-dic):
- Editar, anular, reactivar, eliminar facturas y pagos y ver la bitácora: todos menos cobrador. Al técnico no se le toca nada en el servidor (en la interfaz no tiene facturación). La app Android se ajusta después.
- Servidor: `facturacion #4` (permisos), `#5` (nombre del cliente en la bitácora), `#6` (filtro `mes` y montos en el resumen).
- Impresión con el navegador. `VENCIDA` no se toca hasta Cobranza.

Plan (3-dic), aprobado. Servidor `c7d7268`:
- [x] 11a: lista (`/facturas`: totales, filtros por zona, departamento, municipio, sector y estado, búsqueda, orden por emisión) y bitácora de eliminadas.
- [x] 11b: detalle, registrar pago (drawer), eliminar pago (motivo), editar (página: monto, detalle, fecha esperada), anular o reactivar, eliminar factura sin pagos. La ficha del cliente enlaza al detalle. Permiso `FACTURAS_ADMINISTRAR` (todos menos cobrador y técnico).
- [x] Ajustes pedidos al aprobar 11b (3-dic, aprobados): la búsqueda encuentra por número de boleta o transferencia; filtros «Quién registró el pago» y «Fechas de pago» (un solo día: pulsarlo dos veces); tarjeta «Pagos filtrados»; «Descargar Excel» con hojas «Pagos» y «Facturas» (hasta 10 000 facturas). Servidor `facturacion #7` y `#8` (autorizados y subidos, `203d197`, sin migración).
- [x] 11c (3-dic, aprobada): `/facturas/:id/imprimir` en hoja A4 o ticket de 80 mm (`?formato=`), con la impresión del navegador. Kit: `format="ticket"` en `app-print-sheet`.
- [ ] Probar contra el servidor real: filtros nuevos, el Excel abierto en Excel, y el ticket en la impresora térmica (solo se probó el PDF de Chromium).
- Etiquetas de factura y método de pago pasan de `clientes` a `libs/core`.

Hallazgos del servidor:
- Todas las rutas de facturación están abiertas a cualquier sesión, también eliminar pagos y facturas.
- La bitácora trae `clienteId` sin nombre.
- La lista no filtra por periodo ni fechas; el resumen son conteos, sin montos.
- No hay proceso que marque `VENCIDA`.
- `fechaPago` debe ir con hora: solo el día se guardaría como el anterior.
- `GET /facturacion/facturacion-to-table`, `GET /facturacion/get-facturacion-with-payments/:id`, `GET /facturacion/get-factura-to-edit/:id`, `GET /facturacion/factura-to-pdf/:id`
- `POST /facturacion/create-new-payment`, `DELETE /facturacion/delete-one-payment/:id`, `PATCH /facturacion/update-factura/:id`, `DELETE /facturacion/delete-one-factura`
- `POST /facturacion/generate-factura-internet`, `POST /facturacion/generate-factura-internet-multiple` (también desde la ficha del cliente)
- `GET /factura-eliminacion`

## 12. Rutas de cobro

`/rutas-cobro`, `/rutas-cobro/asignadas` (móvil).

### Plan aprobado el 3-dic (revisado sobre `203d197`)

| Entrega (pausa entre cada una) | Contenido |
|---|---|
| **12a** | `/rutas-cobro`: vistas Abiertas, Cerradas y Todas, búsqueda, cobrador, orden y totales; `/rutas-cobro/:id`: totales, clientes con su deuda, cerrar, reabrir y Excel |
| **12b** | `/rutas-cobro/nuevo` y `/:id/editar`: elegir clientes (búsqueda, zonas, sectores, estado, cobranza, orden por saldo), selección que se conserva entre páginas y «agregar todos»; eliminar |
| **12c** | `/rutas-cobro/asignadas` y `/asignadas/:id` (teléfono): llamar, cómo llegar, cobrar en drawer y comprobante de 80 mm (reutiliza 11c) |

Decidido (3-dic):
- Servidor: solo se le quita al técnico crear, editar, cerrar, eliminar y exportar; lo demás queda igual.
- Servidor: `cobradoEnRuta` por cliente, totales por pestaña, foto del cobrador y pagos de cada ruta.
- En el cobro, junto a «Cómo llegar», las fotos del cliente; sin firmas ni documentos. Sin mapa por ahora.
- Pocos tests.

Reglas del servidor: solo se cobra en una ruta abierta y a sus clientes; el monto no pasa del saldo; `DEPOSITO` exige boleta y no se repite; lo que no llega en el `PATCH` no cambia; eliminar es borrado lógico; `ruta-cobro:cambiada` solo llega a oficina; no hay orden manual de clientes. Las firmas de instalación se guardan como `CLIENTE_GENERAL` e `IMAGEN`: solo las distingue el tipo de evidencia (`FIRMA`).

- [x] 12a (3-dic, aprobada el 4-dic): `libs/features/rutas-cobro`; lista con vistas y totales, cobrador, Excel, cerrar, reabrir y eliminar; detalle con clientes (cobrado en la ruta) y pagos por días con total por método.
- [x] Servidor `ruta-cobro #3–#6` (3-dic, autorizado): `67c7500` en las dos ramas, sin migración.
- [x] 12b (3-dic, aprobada el 4-dic): `/rutas-cobro/nuevo` y `/:id/editar` con un mismo armado (`ui/ruta-editor.ts`): datos arriba, clientes debajo, y lo elegido con total y botón a la derecha (abajo en el teléfono). La selección sobrevive a páginas y filtros; «Agregar los N» confirma si pasan de 100; en la edición se ve qué es nuevo, qué se quitó y quién ya pagó. Sin cambios de servidor.
- Kit: `app-data-table` suma `[bulkBar]` y `[rowLabel]`. Las etiquetas de estado y cobranza del cliente pasaron a `@nova/core/catalogs`.
- [x] 12c (4-dic, aprobada el 4-dic): `/rutas-cobro/asignadas` y `/asignadas/:id`, primero para el teléfono. Vistas Faltan, Cobrados y Todos; la búsqueda mira toda la ruta; llamar (cliente o referencia), cómo llegar y fotos; cobrar en drawer (propone la factura más vieja y su saldo) y comprobante de 80 mm, también desde lo ya cobrado (`GET :id/pagos`). Si el cobro falla sin respuesta clara, se avisa que revise el saldo antes de repetir. Sin cambios de servidor (`67c7500`).
- Compartido: reglas del cobro en `@nova/core/facturacion` y enlaces de llamada y mapa en `@nova/shared/util`.
- [ ] Probar contra el servidor real.
- La ficha del cliente todavía muestra en «Archivos» las firmas de instalación (no se tocó).
- 4-dic, impresión de facturas: el ticket cambia «precio: … Fecha: …» de las facturas antiguas por «del mes de …»; en ticket y A4, si un solo pago la cubrió, solo dice «Pagado completo».

### Rutas

- `GET /ruta-cobro`, `POST /ruta-cobro`, `GET /ruta-cobro/:rutaId`, `PATCH /ruta-cobro/:rutaId`, `PATCH /ruta-cobro/:rutaId/cerrar`, `DELETE /ruta-cobro/:rutaId`, `GET /ruta-cobro/:rutaId/excel`
- `GET /ruta-cobro/rutas-cobros-asignadas`, `GET /ruta-cobro/get-one-ruta-cobro/:rutaId`, `POST /facturacion/create-new-payment-for-ruta`, `GET /internet-customer/get-customers-ruta`

## 13. Cobranza

### Estado (4-dic)

| Entrega | Contenido | Estado |
|---|---|---|
| **13a** | `/cobranza`: etapas con conteo, lo vencido por etapa, zona, solo lista, fechas, búsqueda y orden; `/cobranza/casos/:id`: datos, lotes en que estuvo y cancelar con motivo. Permiso `cobranza.ver` y menú | aprobada (4-dic) |
| **13b** | `?tab=lotes` y `/cobranza/lotes/:id`: conteo por estado, aviso si el corte está apagado, clientes del lote, bitácora, cancelar, excluir (motivo), aprobar y reintentar (contraseña) | aprobada (4-dic) |

- Decidido por el dueño (4-dic): ver y operar Cobranza, incluidos aprobar y reintentar, **solo `SUPER_ADMIN`, `ADMIN` y `COORDINADOR_OPERACIONES`**.
- Servidor: `cobranza #5` (roles), `#6` (nombres junto a los ids) y `#7` (contadores, monto por lote, corte encendido). Comiteados y subidos el 4-dic a `refactorizaciones-hexagonales` y `checkpoints-refactorizaciones` (`a9b68e3`).
- Aprobar no corta al momento: lo hace el repaso (10:00–18:00) y solo con `COBRANZA_CORTE_ACTIVO=true`.
- La lista de lotes no admite búsqueda (se ignora): no enviarla.
- «Excluir del corte» desde la ficha del cliente sigue abierto a todos menos el técnico (no se pidió cambiarlo).

### Rutas

`/cobranza?tab=casos|lotes`. Pantalla nueva: falta permiso y entrada en el menú.
- `GET /cobranza/casos-mora`, `GET /cobranza/casos-mora/:id`, `POST /cobranza/casos-mora/:id/cancelar`
- `GET /cobranza/lotes-corte`, `GET /cobranza/lotes-corte/:id`, `POST /cobranza/lotes-corte/:id/aprobar`, `POST /cobranza/lotes-corte/:id/cancelar`
- `POST /cobranza/lotes-corte/:id/renglones/:renglonId/excluir`, `POST /cobranza/lotes-corte/:id/renglones/:renglonId/reintentar`

## 14. Instalaciones

**Toca routers reales.**

### Estado (4-dic)

| Entrega | Contenido | Estado |
|---|---|---|
| **14a** | `/instalaciones`: estados con conteo, técnico, tipo, fechas programadas y búsqueda; `/instalaciones/:id`: resumen y pestañas trabajo, técnicos, costos, evidencias e historial PPPoE; reprogramar, completar, cancelar (motivo) y subir evidencia. K10 `app-datetime-picker` | aprobada (4-dic) |
| **14b** | `/instalaciones/nueva` (también desde la ficha, `?clienteId=`) y `/instalaciones/:id/editar`; en el detalle: preparar la cuenta PPPoE, activar el servicio (contraseña) y ver credenciales | aprobada (4-dic) |
| **14c** | `/instalaciones/tecnico` y `/tecnico/:id`: mis asignadas por estado y la visita en el teléfono (llamar, cómo llegar, iniciar, completar, conexión y credenciales, cobro, evidencias, reprogramar, cancelar) | aprobada (4-dic) |

- Los botones salen de `acciones` del detalle.
- Completar no envía `activarServicio`: el servicio se activa desde la cuenta PPPoE del detalle, solo si `acciones.activar` de la cuenta lo asigna a esa instalación.
- Fibra + PPPoE: el router se elige entre los que tienen perfil homologado para el plan (`GET /ppoe-perfil-homologacion/select`).
- «Usar un acceso que ya tiene» solo ofrece accesos con cuenta PPPoE: el servidor no lista los demás.
- La edición no cambia cliente, plan, conexión ni fecha (la fecha se reprograma). El alta no enlaza tickets todavía.
- Decidido por el dueño (4-dic): alta y edición solo con lo esencial. No se piden referencia, motivo ni observaciones (si ya existen, se conservan y se ven en el detalle).
- Permisos: activar, preparar y ver credenciales PPPoE ahora también para `ADMIN`; preparar, además, para `OFICINA` (así lo permite el servidor).
- Técnico (14c): ahora tiene en la UI preparar la cuenta y ver credenciales (el servidor ya se lo permite). La opción «Instalaciones asignadas» del menú se oculta a la oficina: `mis-asignadas` es solo para el rol técnico.
- La lista del técnico llega por fecha de registro (no de visita), sin conteos y con un solo estado por consulta.
- Pendiente en el servidor (sin autorizar): `reprogramar` y `cancelar` no comprueban que el técnico esté asignado.
- Servidor: `cliente-instalacion #4` (el técnico revela y sube evidencia solo si está asignado), `#5` (filtros de fecha por día de Guatemala) y `#6` (contadores, filtro por técnico, `acceso` y `acciones` en el detalle). Subidos el 4-dic a `refactorizaciones-hexagonales` y `checkpoints-refactorizaciones` (`031b31d`).
- Probada solo con una API simulada: sin probar contra el servidor real (historial PPPoE, subida real de archivos).
- Imprimir el contrato (`/contrato-cliente/documento`) queda para el módulo 18.

### Rutas

- `GET /cliente-instalaciones/contadores`
- `GET /cliente-instalaciones`, `POST /cliente-instalaciones`, `GET /cliente-instalaciones/mis-asignadas`, `GET /cliente-instalaciones/:id`, `PATCH /cliente-instalaciones/:id`, `GET /cliente-instalaciones/:id/tecnica`
- `PATCH /cliente-instalaciones/reprogramar/:id`, `POST /cliente-instalaciones/iniciar/:id`, `POST /cliente-instalaciones/completar/:id`, `POST /cliente-instalaciones/cancelar/:id`
- `POST /cliente-instalaciones/:id/evidencias/upload`, `POST /cliente-instalaciones/:instalacionId/pppoe/activar`
- `POST /cliente-instalaciones/:instalacionId/credenciales-pppoe/revelar`, `POST /cliente-instalaciones/:instalacionId/accesos/:accesoInternetId/prealta-pppoe/reintentar`
- `GET /cliente-instalaciones/:instalacionId/auditoria-pppoe`, `GET /contrato-cliente/documento`

## 15. Desinstalaciones

**Toca routers reales** (aprobar corta el servicio).

### Estado (4-dic)

| Entrega | Contenido | Estado |
|---|---|---|
| **15a** | `/desinstalaciones`: estados con conteo, motivo, tipo, fechas programadas y búsqueda; `/desinstalaciones/:id`: aviso de lo que falta y pestañas trabajo, técnicos, costos, evidencias, autorización e historial PPPoE; reprogramar, completar, marcar fallida, cancelar y subir evidencia | aprobada |
| **15b** | `/desinstalaciones/nueva` (también desde la ficha, `?clienteId=`): cliente, servicio, tipo, motivo, fecha, equipo, observaciones y técnicos; `/desinstalaciones/:id/editar`: datos, técnicos y costos, cada sección según `acciones` | aprobada |
| **15c** | pedir autorización, bandeja `/desinstalaciones/autorizaciones`, aprobar (contraseña y comentario en un diálogo) y rechazar (motivo), desde el detalle y la bandeja | aprobada |

- Aprobar corta el servicio. Con equipo por retirar queda **en proceso** hasta completarla indicando si se recuperó; el cliente deja de facturarse desde el corte.
- Un acceso sin PPPoE se da de baja sin tocar el router (el servidor antes no dejaba aprobarlo).
- Botones desde `acciones` del detalle. Sin vista de técnico: el servidor no lista sus asignadas.
- Piezas comunes con Instalaciones en `libs/core/operaciones` (etiquetas, técnicos, evidencias).
- Servidor (`cliente-desinstalacion #4`): filtros por día de Guatemala, `contadores`, `acciones` y `bajaConfirmada`, aprobar con equipo, completar validado, sin cancelar ni fallar tras el corte. Subido (`be4a9cc`) a las dos ramas autorizadas.
- El alta no pide ticket ni ubicación. El servidor registra el saldo del cliente en 0 (no lo calcula): la UI solo lo muestra si tiene valor y no lo edita.
- No hay ruta para modificar un técnico: cambiar su papel lo quita y lo vuelve a asignar.
- `autorizaciones/pendientes` devolvía todas las solicitudes; desde `cliente-desinstalacion #5` (`1cf5060`) devuelve solo las pendientes de desinstalaciones programadas.
- Si falla la aprobación por algo distinto de la contraseña, el diálogo se cierra y se muestra cómo quedó (puede quedar en proceso sin baja confirmada).
- Selector de técnicos compartido con Instalaciones (`app-operacion-equipo-campos`).
- Corregido en el kit: `app-money-input` reformateaba en cada tecla («125» quedaba en Q 1.00). Afectaba a los costos de Instalaciones ya comiteados.
- Probada solo con una API simulada.

### Rutas

- `GET /cliente-desinstalaciones/contadores`
- `GET /cliente-desinstalaciones`, `POST /cliente-desinstalaciones`, `GET /cliente-desinstalaciones/contexto-creacion/:clienteId`, `GET /cliente-desinstalaciones/:id`, `PATCH /cliente-desinstalaciones/:id`
- `PATCH /cliente-desinstalaciones/:id/reprogramar`, `PATCH /cliente-desinstalaciones/:id/costos`, `PATCH /cliente-desinstalaciones/:id/iniciar`, `PATCH /cliente-desinstalaciones/:id/completar`, `PATCH /cliente-desinstalaciones/:id/cancelar`, `PATCH /cliente-desinstalaciones/:id/fallar`
- `POST /cliente-desinstalaciones/:id/evidencias/upload`, `POST /cliente-desinstalaciones/:id/tecnicos`, `GET /cliente-desinstalaciones/:id/tecnicos`, `DELETE /cliente-desinstalaciones/:id/tecnicos/:tecnicoOperacionId`
- `POST /cliente-desinstalaciones/:id/autorizaciones`, `GET /cliente-desinstalaciones/autorizaciones/pendientes`, `PATCH /cliente-desinstalaciones/autorizaciones/:id/aprobar`, `PATCH /cliente-desinstalaciones/autorizaciones/:id/rechazar`

## 16. PPPoE

**Toca routers reales.** `/pppoe/cuentas`, `/pppoe/operaciones`, `/pppoe/homologaciones`, `/pppoe/auditoria`.

### Estado (5-dic)

| Entrega | Contenido | Estado |
|---|---|---|
| **16a** | `/pppoe/homologaciones` (alta y código de perfil en diálogo, activar y desactivar) y `/pppoe/auditoria` | aprobada 5-dic (datos simulados) |
| **16b** | `/pppoe/cuentas` (vistas por estado con contador, filtros) y `/pppoe/cuentas/:id` (cuenta, operaciones, historial; ver y copiar la contraseña); enlace desde la ficha | aprobada 5-dic (datos simulados) |
| **16c** | suspender, reactivar y dar de baja desde la cuenta; reintentar, cerrar atascada y cancelar; `/pppoe/operaciones` y su detalle con pasos e intentos | aprobada 5-dic (router simulado) |
| **16d** | `/pppoe/cuentas/nueva`: cuenta nueva (prealta, y «Activar servicio» desde la cuenta) o adopción de un usuario que ya está en el router (comprobar → adoptar); enlace desde la ficha | aprobada 5-dic (router simulado) |

- Servidor aplicado y subido el 4-dic (`d8386cb`, sin migración): `pppoe-automatizacion #16` (acciones `darDeBaja`, `requiereContrasena` y en el detalle de operación; `contadores` de cuentas y operaciones; fechas de operaciones por día de Guatemala) y `#17` (PPPoE solo para los tres roles; la consulta de cuentas y `select` quedan para oficina).
- La sección PPPoE del menú no la ve oficina; desde instalaciones conserva prealta y credenciales.
- Una operación fallida o parcial bloquea las demás acciones de la cuenta hasta reintentarla (regla del servidor).
- Las acciones del router usan un diálogo propio (motivo y contraseña), sin aviso emergente de error: el rechazo se lee dentro y la falla queda escrita en la cuenta. La clave de idempotencia es una por apertura.
- «Cerrar operación atascada» se ofrece solo si lleva más de 2 minutos (criterio de la UI; el servidor la admite desde el inicio).
- Alta y adopción: solo los tres roles de PPPoE (oficina da de alta desde instalaciones). La adopción se comprueba primero; si se cambia un dato, hay que volver a comprobar. La contraseña del usuario del router no se guarda en la URL ni en el navegador.
- Falta probar contra el servidor y un router reales.
- No se construye «autorizar»: ningún flujo actual deja operaciones esperando autorización.
- Permisos (dueño, 4-dic): PPPoE lo administran `SUPER_ADMIN`, `ADMIN` y `COORDINADOR_OPERACIONES`, que pueden hacer todo con la cuenta.

### Experiencia (pedido del dueño: apartado muy usado)

- Activar, suspender y reactivar se hacen cómodos desde el teléfono: acción principal visible en el detalle, no escondida en «⋯».
- El router tarda: botón con `[loading]` hasta la respuesta; no se muestra un error antes de tiempo ni se invita a repetir mientras la operación sigue en curso.
- El resultado se lee de la respuesta (`estadoOperacion`, `errorMensaje`): una operación fallida o parcial se queda escrita en la pantalla, no solo en un aviso emergente.
- Probar a 360 px y escritorio. Solo datos simulados: nunca contra un router real.

### Rutas

- `GET /pppoe-cuentas`, `GET /pppoe-cuentas/:cuentaPppoeId`, `POST /pppoe-cuentas/:cuentaPppoeId/revelar-credenciales`
- `POST /pppoe-cuentas/prealta`, `POST /pppoe-cuentas/:cuentaPppoeId/provisionar`, `POST /pppoe-cuentas/:cuentaPppoeId/suspender`, `POST /pppoe-cuentas/:cuentaPppoeId/reactivar`, `POST /pppoe-cuentas/:cuentaPppoeId/dar-de-baja`
- `POST /pppoe-cuentas/adopcion/verificar`, `POST /pppoe-cuentas/adopcion`
- `GET /pppoe-operaciones`, `GET /pppoe-operaciones/:operacionId`, `POST /pppoe-operaciones/:operacionId/autorizar`, `POST /pppoe-operaciones/:operacionId/reintentar`, `POST /pppoe-operaciones/:operacionId/recuperar`, `POST /pppoe-operaciones/:operacionId/cancelar`
- `GET /ppoe-perfil-homologacion`, `POST /ppoe-perfil-homologacion`, `GET /ppoe-perfil-homologacion/select`, `GET /ppoe-perfil-homologacion/:id`, `PATCH /ppoe-perfil-homologacion/:id/codigo-perfil`, `PATCH /ppoe-perfil-homologacion/:id/activar`, `PATCH /ppoe-perfil-homologacion/:id/desactivar`
- `GET /pppoe-auditoria`

## 17. Routers MikroTik

`/red/routers`. Sin refactorizar en el servidor; solo lleva un parche de seguridad (`mikro-tik #1`, 5-dic, subido).

- Aprobado el 5-dic: lista, alta y edición. Sin detalle ni «eliminar» (hace lo mismo que retirar). Menú: fuera OLT.
- Administran `SUPER_ADMIN`, `ADMIN` y `COORDINADOR_OPERACIONES`; la consulta sigue abierta porque la usan los filtros de clientes.
- Cambiar host, puerto, usuario o contraseña del router pide la contraseña del operador. Al crear, `empresaId` sale de la sesión (la ruta lo exige).
- Al retirar se avisa cuántas cuentas PPPoE quedan sin control.
- Pendiente en el servidor: no se verifica la huella SSH del router (requiere guardarla por router y una migración); no hay «probar conexión».
- Falta probar contra el servidor real.
- `GET /mikro-tik`, `POST /mikro-tik`, `GET /mikro-tik/:id`, `PATCH /mikro-tik/:id`, `PATCH /mikro-tik/:id/desactivar`, `PATCH /mikro-tik/:id/reactivar`, `DELETE /mikro-tik/:id`

## 18. Plantillas de contrato

| Entrega | Qué | Estado |
|---|---|---|
| **18a** | `/contratos/plantillas`: lista con búsqueda y orden; ficha, alta, edición y duplicar; variables que se insertan donde está el cursor, vista previa y aviso de lo que saldría sin rellenar | aprobada (5-dic) |
| **18b** | Botón «Contrato» en la instalación → `/contratos/instalacion/:id`: se elige la plantilla (`?plantilla=`) y se imprime o guarda como PDF desde el navegador | aprobada (5-dic) |

- La plantilla es texto plano: **no** se usa `ngx-tiptap` (K18 descartado). El kit ganó `app-textarea` con `[autoGrow]="false"` e `insert()`.
- El servidor solo reemplaza `[variable]`. La lista de variables está copiada en `contratos/ui/plantilla-datos.ts` (no hay ruta que las liste).
- Oficina y coordinador leen; crear, editar y eliminar: super admin y admin (`plantillas-contrato.administrar`).
- La hoja imprime las observaciones de la instalación, como el sistema anterior.
- Decidido por el dueño (5-dic) para 18b: solo hoja carta; las notas de costos de la instalación **no** se imprimen.
- Pendiente en el servidor: no se guarda el contrato emitido (reimprimir usa el texto actual); el técnico no puede imprimirlo.
- Probada solo con una API simulada.
- Error visto en producción (4-dic): una instalación sin cuenta PPPoE responde 500 al abrirla **y al crearla** (ya guardada, por eso se repite al reintentar). Producción corre el código anterior (`cuentaPppoe.id`); en `refactorizaciones-hexagonales` está corregido desde `cliente-instalacion #6` (`031b31d`) y el alta es una sola transacción. El React de producción tampoco admite la cuenta vacía: se arregla al desplegar servidor y UI nuevos.

- `GET /contrato-plantilla`, `POST /contrato-plantilla`, `GET /contrato-plantilla/:plantillaId`, `PATCH /contrato-plantilla/:plantillaId`, `DELETE /contrato-plantilla/:plantillaId`

## 19. WhatsApp: campañas y plantillas

**Envía mensajes reales.** Chats, bot y galería no están en este servidor; «Mensajería WhatsApp» y «Galería» salieron del menú (decidido 5-dic; «Bot» sigue).

| Entrega | Qué | Estado |
|---|---|---|
| **19a** | `/whatsapp/plantillas`: tarjetas con vista previa, filtros en la URL, «Cargar más»; alta en `/whatsapp/plantillas/nueva` (encabezado, variables con ejemplos, pie, botones) y eliminar | aprobada (5-dic) |
| **19b** | `/whatsapp/campanas/nueva`: plantilla, destinatarios y confirmación, con costo aproximado | aprobada (5-dic) |
| **19c** | `/whatsapp/campanas`: historial; `/whatsapp/campanas/:id`: avance (se actualiza sola mientras envía), destinos filtrables por resultado con su motivo y «Reanudar envío»; al enviar se abre el detalle. El menú pasa a «Campañas» | aprobada (7-dic) |

- Servidor `mensajeria-cliente #5` (5-dic): campañas, plantillas y destinatarios solo oficina; crear y borrar plantillas solo super admin y admin (`whatsapp.plantillas.administrar`).
- Los límites de la plantilla (60, 1024, 25, 3 botones) son de WhatsApp; están en `whatsapp/data-access/whatsapp.models.ts`.
- La autenticación no se crea desde aquí; las plantillas no se editan (el servidor no tiene esa ruta). `utility/image` no se usa.
- Faltantes del servidor: no se puede detener una campaña; se puede borrar una plantilla que usan los avisos automáticos (solo se advierte); la campaña usa solo el teléfono principal; la imagen de campaña se pega como dirección pública; el historial ignora la búsqueda.
- 19b: solo se envían plantillas sin variables, carrusel, video ni documento; los filtros van en la URL y la selección se conserva al cambiarlos; se cuenta un mensaje por número distinto; máximo 2000 clientes.
- Costo aproximado: `GET /whatsapp-campaigns/tarifas` (`mensajeria-cliente #6`, subido el 5-dic en `4103f58`), con `WHATSAPP_TARIFA_MARKETING_USD` y `WHATSAPP_TARIFA_SERVICIO_USD`. Sin la ruta o sin tarifa, la pantalla no muestra costo.
- 19c: la lista y el detalle se vuelven a pedir cada 4 s mientras haya una campaña `EN_CURSO`; los destinos se repiden cuando cambia el avance. «Reanudar» solo aparece en `INTERRUMPIDA` (una campaña en curso sin avance por 5 min pasa sola a interrumpida). `SIN_CONFIRMAR` no se reintenta: el servidor no lo permite, para no escribir dos veces al cliente. `ENVIADO` significa aceptado por WhatsApp, no leído.
- Probado solo con una API simulada; nada contra Meta.

- `GET /whatsapp-campaigns`, `POST /whatsapp-campaigns/send-massive-message`, `GET /whatsapp-campaigns/:campaniaId`, `GET /whatsapp-campaigns/:campaniaId/envios`, `POST /whatsapp-campaigns/:campaniaId/reanudar`, `GET /internet-customer/whatsapp-campaing`
- `GET /whatsapp-template`, `POST /whatsapp-template`, `POST /whatsapp-template/utility/image`, `POST /whatsapp-template/media-handle`, `DELETE /whatsapp-template/meta/name/:name`

## 20. Jornadas y ubicación

`/tracking`. La web solo consulta (iniciar, reportar y cerrar el seguimiento es de la app del técnico).

| Entrega | Qué | Estado |
|---|---|---|
| **20a** | `/tracking`: jornadas por día con búsqueda y filtros en la URL (técnico, días, estado de sesión); `/tracking/jornadas/:id`: resumen (minutos con y sin seguimiento), asistencia, sesiones y pestaña «Puntos» (recorrido en el mapa de Google, una fila lo centra) | ✅ aprobado 7-dic |
| **20b** | Pestaña «En vivo»: mapa de Google con los técnicos, `tracking:ubicacion-actualizada` y `tracking:estado-cambiado`, y el recorrido de una jornada (ya en la pestaña Puntos) | ✅ aprobado 7-dic: `/tracking/en-vivo` |

- Acceso en la web: super admin, admin, coordinador y oficina (decidido 7-dic; el servidor deja entrar a cualquier sesión).
- `fecha` de la jornada llega como instante a medianoche UTC: se lee con `diaDe` (los primeros 10 caracteres) para no mostrar el día anterior. Los filtros de días se envían como `YYYY-MM-DD`.
- La ruta de historial no admite `sortBy`, solo `sortDir`.
- **Google Maps (decidido 7-dic, 20b):** llave en una variable de entorno de la UI, restringida por dominio y por API (solo Maps JavaScript), con cuota diaria de cargas de mapa (≈322 = 10 000 ÷ 31) y alertas de presupuesto. Una sola instancia del mapa, que los eventos del socket solo mueven; el mapa se carga al abrir «En vivo» o el recorrido; nada de Geocoding, Directions ni Roads. El React tenía la llave escrita en el código (`GoogleMapsProvider`): cambiarla y restringirla.
- `GET /real-time-location/tracking/realtime`, `GET /real-time-location/tracking/history`, `GET /real-time-location/tracking/attendance/:asistenciaId`, `GET /real-time-location/tracking/attendance/:asistenciaId/locations`, `GET /real-time/last-locations`

## 21. Notificaciones

**En revisión (7-dic).** Campana en la barra superior (`nv-notificaciones-campana`, en `@nova/core/notificaciones`): contador de sin leer, panel con las últimas 8, «Marcar todas como leídas» (con confirmación) y «Ver todas». Bandeja `/notificaciones` (`@nova/features/notificaciones`): filtros en la URL (categoría, severidad, días, sin leer, búsqueda), marcar como leída, descartar y descartar todas (con confirmación). `notificacion:creada` invalida contador y listas y avisa con toast si es alerta, error o crítica. Abrir una notificación la marca como leída (sin confirmar) y lleva a la pantalla de su `referencia`: `LoteCorte`, `ClienteInternet`, `TICKET_SOPORTE`, `FACTURACION_ZONA`; un tipo desconocido no lleva a ningún lado y el campo `ruta` del servidor no se usa. Permiso nuevo `NOTIFICACIONES_VER` para todos los roles. Pieza nueva del kit: `app-list-button`. K12 («cargar más») no hizo falta: el panel muestra 8 y manda a la bandeja.

Campana en la barra superior y bandeja.
- `GET /notificaciones`, `GET /notificaciones/contadores`, `POST /notificaciones/leer-todas`, `POST /notificaciones/descartar-todas`, `POST /notificaciones/:notificacionId/leer`, `DELETE /notificaciones/:notificacionId`

## 22. Tareas programadas

**Ejecutar envía y factura de verdad.** Falta entrada en el menú.
- `GET /tareas-programadas/ejecuciones`, `GET /tareas-programadas/manuales`, `POST /tareas-programadas/:tarea/ejecutar`

## 23. Reportes

El servidor los deja a "cualquier sesión": el permiso lo cuida la UI.
- `GET /excel-reports/clientes`, `GET /excel-reports/tickets`, `GET /excel-reports/facturacion`, `GET /reports/clientes-internet.xlsx`
- `POST /generate-reports/historial-pagos`, `POST /generate-reports/exportar-info`, `POST /generate-reports/cobranza`, `POST /generate-reports/tickets/diario`

## 24. Créditos

Servidor refactorizado (`credito #1–#6`, `9d76a4a`). Tres entregas:
- **24a ✅ 7-dic** lista `/creditos`, detalle `/creditos/:id` (cuotas, moras, pagos, calificación), registrar pago, pagar mora, eliminar pago (contraseña, solo `SUPER_ADMIN`/`ADMIN`).
  `GET /credito`, `GET /credito/contadores`, `GET /credito/:id`, `GET /credito/cliente/:clienteId/calificacion`, `POST /credito/:id/pagos`, `POST /credito/:id/pagos/:pagoId/eliminar`, `POST /credito/:id/moras/:moraId/pagar`
- **24b ✅ 7-dic** registrar crédito `/creditos/nuevo` (mensual, quincenal, semanal o a medida con cuotas a mano) y expediente del cliente: pestaña «Expediente» en el detalle (datos, referencias, galería y PDF), `/creditos/expediente/:clienteId` para editar datos y referencias, drawer para subir archivos con su tipo. «Registrar crédito» vuelve al menú.
  `POST /credito`, `GET/PUT/DELETE /credito/cliente/:clienteId/expediente`, `POST …/expediente/archivos`, `DELETE …/expediente/archivos/:archivoId`
- **24c ✅ 7-dic** `/creditos/plantillas` (lista con tipo y estado en la URL; activar y desactivar con confirmación), `/creditos/plantillas/nueva` y `/creditos/plantillas/:id` (editor de texto plano con las variables del servidor; quien no administra solo lee), `/creditos/:id/documento` (armar con una plantilla activa, avisar variables sin dato, imprimir desde el navegador, guardar o quitar el contrato del crédito). Botón «Documentos» en el detalle. Sin firma: el servidor no tiene flujo (`firmadoEn` siempre vacío).
  `/plantillas-legales` (+ `/variables`, `/:id`, `activar`, `desactivar`), `GET /credito/:id/documento`, `GET/POST/DELETE /credito/:id/contrato`

---

## Rutas que la web NO consume

| Ruta | Por qué |
|---|---|
| `DELETE /credito/delete-all`, `DELETE /contrato/delete/all`, `DELETE /credito-cliente-expediente/delete-all-archivo`, `DELETE /cliente-instalaciones/delete-all` | borran todo: no se exponen nunca |
| `POST /crm-bot-functions/create-ticket`, `POST /mensajeria-cliente/bot/mensajes` | las llama el bot |
| `GET /whatsapp-meta/webhook`, `POST /whatsapp-meta/webhook` | las llama Meta |
| `POST /real-time-location/tracking/start`, `GET /real-time-location/tracking/me`, `POST /real-time-location/tracking/location`, `POST /real-time-location/tracking/:sesionTrackingId/finish` | app Android del técnico |
| `PUT /push-dispositivos/:instalacionId`, `DELETE /push-dispositivos/:instalacionId` | push de la app Android |
| `GET /` | comprobación de que el servidor vive |

OLT está retirado: quitarlo del menú. Los módulos `ciclo-facturacion`, `cliente-cobranza`, `mikrotik-*`, `pppoe-acceso-internet`, `pppoe-credentials` y `pppoe-operacion` son internos del servidor (sin controlador).

---

## 25. Reportes: refactor y reportes nuevos

Servidor (`refactorizaciones-hexagonales`): `excel-reports #1` (`8095d62`), `#2` (`9c8be3b`) y `#3` (`2006aba`).
- **25a ✅ servidor:** rutas `/excel-reports/*` solo para oficina, admin, super admin y coordinador (`ROLES_OFICINA`); escritor de Excel con cabecera, filtro automático, encabezado fijo, totales con `SUBTOTAL`, duraciones `h:mm`, enlaces y nombres de hoja seguros; fechas reales en clientes y tickets. Sin cambios en la UI.
- **25b-1 ✅ 8-dic:** `GET /excel-reports/cobranza` reemplaza a `POST /generate-reports/cobranza`. Filtros: `fechaDesde`, `fechaHasta` (días; sin fechas, el mes en curso), `metodosPago`, `origenesPago`, `cobradorIds` (el servidor también acepta `rutaIds` y `zonaIds`; la UI aún no los ofrece). Hojas: Resumen, Cuadre diario, Pagos y Facturas. La UI avisa mientras genera y no impone tiempo límite (probado con una espera de 75 s contra un servidor de mentira).
- **25b-2 ✅ aprobado:** `GET /excel-reports/tickets` acepta `modoFecha` (`APERTURA` por defecto, `CIERRE`, `ACTUALIZACION`, `ACTIVIDAD`) y trae la tabla «SLA por prioridad» en la hoja Dashboard (objetivos fijos: urgente 4 h, alta 8 h, media 24 h, baja 48 h; mide finalizados con tiempo total). La hoja «Periodo» solo cuenta los abiertos en el rango. La pestaña «Tickets por día» se quitó. No entran las alertas de reaperturas y de etiqueta «instalación» ni el «% conforme» por técnico del reporte viejo.
- [x] 25b-3 ✅ 8-dic (`e3944e5`): retirados `generate-reports` y `reports`. Sin reemplazo: `historial-pagos` (matriz de pagos por mes) y `exportar-info` (clientes por ids); candidatos del 25c. El React los seguía llamando: se cambia junto con el servidor.
- [ ] 25c: reportes nuevos. **Morosidad y corte** ✅ aprobada (`1129b9d`). **Ingresos por plan** ✅ aprobada (`48c5a22`). **Matriz de pagos** ✅ aprobada (`3049d99`, reemplaza a `historial-pagos`). **Clientes y PPPoE** ✅ aprobada (`5b82256`). **Productividad técnica** (`feb18c7`, `GET /excel-reports/productividad-tecnica`): servidor ✅, pestaña en revisión. Siguen: créditos, clientes activos sin facturar (ya sale en Ingresos por plan), campañas.
- Faltante conocido: el reporte viejo filtraba por estado de la factura y por día de generación; el nuevo no (se filtra en Excel).
