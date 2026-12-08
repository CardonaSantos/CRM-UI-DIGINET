# CRM NOVA UI — Relevo entre chats

> Dónde va el trabajo y cómo se trabaja. **Léelo al empezar un chat y actualízalo al cerrar cada módulo o antes de cambiar de chat.**
> Última actualización: 8-dic-2026.

## Mensaje para abrir el siguiente chat

```
Lee docs/relevo.md (en especial §2) y las guías que indica. Los módulos 1 a 12 están aprobados y
comiteados. El módulo 13 (Cobranza) está aprobado y comiteado (`fbf6d95`, sin push); su servidor (`cobranza #5–#7`) ya está subido (`a9b68e3`). Módulo 14 (Instalaciones, 14a oficina → 14b alta y PPPoE → 14c técnico): servidor `cliente-instalacion #4–#6` subido (`031b31d`); aprobado y comiteado (sin push). Módulo 15 (Desinstalaciones): servidor `cliente-desinstalacion #4–#5` subido (`1cf5060`); aprobado y comiteado (sin push). El ajuste de impresión de facturas (mes pagado y «Pagado completo») está comiteado; `main` y `checkpoints` subidos el 4-dic hasta ahí. Sigue el módulo 16 (PPPoE): 16a (homologaciones y auditoría), 16b (cuentas y su detalle), 16c (acciones sobre el router y operaciones) y 16d (alta manual y adopción) hechas el 4 y 5-dic: módulo completo, aprobado el 5-dic y comiteado (sin push). El 17 (Routers MikroTik) está aprobado y comiteado (sin push); su parche de servidor `mikro-tik #1` (roles, contraseña del operador y sin huellas en el log) está subido; servidor `pppoe-automatizacion #16–#17` y `mikro-tik #1` subidos (`8596189`). Módulo 18 (Plantillas de contrato): 18a (lista, ficha, alta y edición) aprobada y comiteada el 5-dic (sin push); 18b (imprimir el contrato desde la instalación: solo carta, sin las notas de costos) aprobada el 5-dic: módulo 18 completo, comiteado y subido a `main` y `checkpoints`. El 19 (WhatsApp) está en curso: 19a (plantillas) aprobada y comiteada (sin push); servidor `mensajeria-cliente #5` y
`cliente #5` subidos (`4bcbea9`). 19b (enviar campaña) aprobada y comiteada (sin push); servidor `mensajeria-cliente #6` (tarifas) subido (`4103f58`). 19c (historial, detalle y reanudar) aprobada y comiteada: módulo 19 completo (sin push). Módulo 24 (Créditos) aprobado completo el 7-dic, sin comitear. Módulo 20: 20a (jornadas y detalle) en revisión, sin comitear; 20b es el mapa en vivo con Google Maps
(historial). Primero git fetch en ../SERVER_CRM_NOVA (solo lectura).
Commits y push solo cuando yo lo pida; en el servidor nada a main y solo con mi autorización por
cada cambio, mostrando el diff antes.
```

## 1. Qué leer, en orden

| # | Archivo | Para qué |
|---|---|---|
| 1 | `CLAUDE.md` | límites, carpetas, nomenclatura, Angular, datos y errores (se carga solo) |
| 2 | este | estado y forma de trabajo |
| 3 | `docs/checklist-modulos.md` | módulo, rutas del servidor y pasos |
| 4 | `docs/guia-patrones-ui.md` | página, drawer, diálogo, botones, carga, vacío, navegación |
| 5 | `docs/guia-desarrollo-ui.md` | contrato, sesión, errores y detalle por módulo (§6) |
| 6 | `docs/api/<modulo>.md` | forma de cada ruta |
| 7 | `docs/guia-dashboards.md` | solo para indicadores, gráficas o tiempo real |

## 2. Estado

| Qué | Estado |
|---|---|
| Fase 0 y Fase 1 (shell y kit con catálogo `/_design`) | ✅ |
| Fase K (K1–K9: sesión, errores, URL, cambios sin guardar…) | ✅ 30-nov |
| **Módulo 1, dashboard e inicio del técnico** | ✅ 1-dic, aprobado por el dueño. Falta probarlo contra el servidor real |
| **Módulo 2, Sectores** (con K25) | ✅ 1-dic, revisado por el dueño (con la barra en las listas desplegables). Falta probarlo contra el servidor real |
| **Módulo 3, Categorías de soporte** | ✅ 1-dic, revisado por el dueño. Falta probarlo contra el servidor real |
| **Módulo 4, Servicios** | ✅ 1-dic, revisado por el dueño. Falta probarlo contra el servidor real |
| **Módulo 5, Zonas de facturación** | ✅ 1-dic, revisado por el dueño. Falta probarlo contra el servidor real |
| **Módulo 6, Usuarios y perfil** | ✅ 1-dic, revisado por el dueño (con `app-image-crop-dialog`: toda imagen se encuadra antes de subir). Falta probarlo contra el servidor real |
| **Módulo 7, Empresa** | ✅ 1-dic, revisado por el dueño (commit `e91a0ec`). Falta probarlo contra el servidor real |
| **Módulo 8, Clientes** | ✅ 2-dic construido (8a lista, 8b alta/edición, 8c ficha), subido a las ramas y **aprobado por el dueño** (2-dic). Detalle en §2.1 |
| **Estética «Relieve» del kit** | ✅ 2-dic, aprobada por el dueño en las páginas y comiteada (patrones §7). Detalle en §2.0 |
| **Módulo 9, Tickets** | ✅ 9a, 9b y 9c (boleta y conformidad) aprobadas (3-dic). Servidor en `09edd93` (`ticket-soporte #7`). Falta probar contra el servidor real |
| **Módulo 10, Metas y métricas** | ✅ 10a (metas) y 10b (métricas) aprobadas el 3-dic. Servidor en `a07a2c2` (`ticket-soporte-metrica #3` acceso sin técnico, `#4` foto, `#5` totales por estado). Falta probar contra el servidor real |
| **Módulo 11, Facturación** | ✅ 11a (`/facturas` y `/facturas-eliminadas`), 11b (detalle, pagos, editar, anular y eliminar), ajustes de la lista (boleta, quién cobró, fechas de pago, Excel) y 11c (impresión A4 y 80 mm) aprobadas el 3-dic. Servidor en `203d197` (`facturacion #7` y `#8`). Falta probar contra el servidor real |
| **Módulo 12, Rutas de cobro** | ✅ 12a (lista y detalle), 12b (nueva ruta y edición) y 12c (mis rutas y cobro en el teléfono) aprobadas el 4-dic. Servidor en `67c7500` (`ruta-cobro #3–#6`). Falta probar contra el servidor real |
| **Módulo 13, Cobranza** | ✅ 13a (casos) y 13b (lotes de corte) aprobadas y comiteadas el 4-dic (`fbf6d95`, sin push). Servidor en `a9b68e3` (`cobranza #5–#7`). Falta probar contra el servidor real |
| **Módulo 14, Instalaciones** | ✅ 14a (lista y detalle de oficina), 14b (alta, edición y PPPoE) y 14c (vistas del técnico) aprobadas y comiteadas el 4-dic, sin push. Falta probar contra el servidor real. Servidor en `031b31d` (`cliente-instalacion #4–#6`). Detalle en la checklist §14 |
| **Módulo 15, Desinstalaciones** | ✅ Aprobado y comiteado el 4-dic (sin push); servidor `#4–#5` subido (`1cf5060`). Sin probar contra el servidor real. Incluye la corrección de `app-money-input`. Detalle en la checklist §15 |
| **Módulo 19, WhatsApp** | 🔨 5-dic: 19a (plantillas Meta) aprobada y comiteada; 19b (enviar campaña) aprobada y comiteada, con `mensajeria-cliente #6` (tarifas, `4103f58`) subido; módulo completo, 19c aprobada el 7-dic. Servidor en `4bcbea9` (`mensajeria-cliente #5` roles, `cliente #5`). Envía mensajes reales: solo datos simulados. Detalle en la checklist §19 |
| **Confirmar antes de guardar** | ✔ 1-dic: todo alta y edición pide un diálogo (`confirmCreate` / `confirmSave` del kit) después de validar y antes de enviar; sin cambios no se pregunta. Aplicado a clientes, planes, servicios, usuarios, empresa, zonas y perfil. Los diálogos de catálogo simple (sectores, etiquetas, soluciones, tipos) usan su botón «Guardar» como confirmación |

Git: `main` es la rama de trabajo; `checkpoints` guarda puntos de control; ambas se mueven juntas y se suben solo cuando el dueño lo pide. Subidas el 4-dic hasta el módulo 15 y el ajuste de impresión (ver `git log`).
Servidor revisado: `refactorizaciones-hexagonales` y `checkpoints-refactorizaciones` en `4103f58` (`mensajeria-cliente #6`, tarifas de campaña; variables `WHATSAPP_TARIFA_MARKETING_USD` y `WHATSAPP_TARIFA_SERVICIO_USD`). Antes: `4bcbea9` (`mensajeria-cliente #5` y `cliente #5`, subidos el 5-dic, sin migración). Antes: `8596189` (`mikro-tik #1`). Antes: `d8386cb` (`pppoe-automatizacion #16` acciones y contadores, `#17` PPPoE solo para super admin, admin y coordinador; subidos el 4-dic, sin migración; el dueño debe reiniciar su servidor local). Antes: `1cf5060` (`cliente-desinstalacion #4–#5`). Antes: `031b31d` (`cliente-instalacion #4–#6`). Antes: `a9b68e3` (`cobranza #5–#7`). Antes: `67c7500` (`ruta-cobro #3` sin técnico al escribir ni exportar, `#4` cobrado por cliente y fotos, `#5` totales, `#6` pagos de la ruta; subidos el 3-dic, sin migración; el dueño debe reiniciar su servidor local). Antes: `203d197` (`facturacion #7` búsqueda por boleta y filtros de pago, `#8` reporte en Excel; subidos el 3-dic, sin migración; el dueño debe reiniciar su servidor local). Antes: `c7d7268` (`facturacion #4–#6`: el cobrador no edita ni elimina, nombre del cliente en la bitácora, filtro `mes` y montos; subidos el 3-dic, sin migración; el dueño debe reiniciar su servidor local). Antes: `a07a2c2` (`ticket-soporte-metrica #4` y `#5`). Antes: `bc9d523` (`#3`). Antes: `09edd93` (`ticket-soporte #7`: foto del técnico y apoyos en lista y detalle). Antes: `92d39b5` (`ticket-soporte #6`, subido el 2-dic: todos los roles menos el técnico operan los tickets). Antes: `52236df` (`cliente #4`: la ficha trae `cuentaPppoe`, sin migración; el dueño debe reiniciar su servidor local). Antes: `cliente #1` amplía `customer-to-table`, `#2` busca por DPI e id, `#3` agrega contactos adicionales (migración `prisma migrate deploy`), `zona-facturacion #6`, contraseñas (`#7`, `cobranza #4`). Todos autorizados uno a uno y subidos solo a esas dos ramas; `main` del servidor (`108c6ef`) no se toca nunca.
La rama `checkpoints-refactorizaciones` **local** está atrasada: mirar siempre `origin/`.

**Checkpoint final #1 (8-dic-2026)**, solo en `checkpoints` (nada a `main`): módulo 25 (Reportes) cerrado, toasts con icono centrado y detalle del error en los 500, archivos del cliente (subir con título editable «Imagen N» y quitar), comprobante de pago en carta, media carta, ticket 80 y 56 mm. Servidor `refactorizaciones-hexagonales` y `checkpoints-refactorizaciones` en `73a2f77`: `almacenamiento-media #4` (fotos de cliente en `{MEDIA_BASE_PREFIX}/clientes/imagenes`, como producción) y `facturacion #3` (los pagos van en orden, 409 `FACTURA_ANTERIOR_PENDIENTE`). Sin probar contra el servidor ni la base reales; el despliegue lo hace el dueño. Pendiente: «Bot» del menú; servicios adicionales en el comprobante (el servidor los retiró de `factura-to-pdf`); antes de desplegar, revisar clientes con facturas viejas sin pagar.
El servidor es de solo lectura; si hiciera falta tocarlo, avisar antes qué y por qué, solo en la rama que corresponda y nunca en `main`.

### 2.0 Estética «Relieve» (2-dic)

**Dónde está:** `libs/app/src/theme/app-relieve{,-controls,-data,-ambiente}.css` (importados en `apps/crm/src/styles.css`), avisos emergentes en `app-theme.css`, tema de gráficas en `app-chart.ts`. Reglas en patrones §7.
**Pendiente:** (1) fuente: se recomendó **Inter** en lugar de IBM Plex Sans Condensed (dejando Plex Mono), ofreciendo antes un comparador en `/_design`; el dueño no ha decidido; (2) la prueba `ux.spec.ts` «el menú ilumina…» no simula la API: con el servidor del dueño encendido la sesión falsa recibe 401 y falla a ratos; (3) revisar «Tipo de pago» en la ficha (las celdas de tabla ya pintan «—»); (4) sin probar en un equipo modesto (el vidrio es lo que más puede costar); (5) ECharts no tiene activado el gráfico de pastel.

### 2.1 Módulo 8, Clientes: qué hay y qué falta

**Hecho (2-dic):** lista con KPIs y filtros en la URL; alta y edición por secciones con contactos adicionales y confirmación antes de guardar; ficha `/clientes/:id?tab=` con tarjeta de resumen, avisos (eliminado, excluido del corte) y pestañas Resumen (ubicación con mapa satélite y atajos a Google Maps), Facturas (tabla con saldo), Tickets (tabla + panel lateral ancho con toda la actividad: cambios y comentarios con imágenes en miniatura, desde `GET /ticket-soporte/:id/actividad`), Red (IP y cuenta PPPoE, solo lectura; Wi-Fi oculto con ojo), Archivos (galería con carrusel y pantalla completa), Historial y Comunicaciones (ocultos al técnico). Acciones de la ficha: Editar, Generar factura (año en selector, un mes o rango), Excluir/Incluir en el corte. **Eliminar vive solo en la pantalla de editar** (y en el menú «⋯» de la lista).
**Falta:** (1) comprobar lo de «Sin verificar» (mis pruebas usaron respuestas simuladas); (2) crear contrato y documento: depende de instalaciones y plantillas; (3) subir y quitar archivos del cliente; (4) registrar pago: es del módulo Facturas; (5) servidor, con autorización por cambio: el texto de actividad del ticket trae ids de técnico en vez de nombres, y `ActualizarClienteDto` hereda `contactos` y lo ignora (`cliente #5`); (6) mapa interactivo o rutas dentro de la app: `@angular/google-maps` + llave (K16).
**Sin verificar:** el mapa dibujando (el entorno de pruebas no llega a Google), pantalla completa de la galería, imágenes reales del CDN, la consulta de PPPoE y la actividad del ticket contra datos reales.

### 2.2 Convenciones decididas (resumen; el detalle está en las guías)

- **Migas sin «Inicio»** (2-dic): empiezan en la sección; «Inicio» llevaba al dashboard y no a «volver». Una sola barra con «←» y migas.
- **Confirmar antes de guardar:** todo POST/PATCH/DELETE pide diálogo tras validar; sin cambios no se pregunta ni se envía.
- **Mostrar solo lo que existe:** un dato sin valor no se pinta (nada de filas con «—» en secciones de solo lectura); secciones compactas; cifras de apoyo en una franja de una línea (`nv-cifras-strip`).
- **Detalle de un registro dentro de otro:** panel lateral (`app-drawer`, `size="form"` o `"wide"`), no página. Comentarios con imágenes: miniatura chica y visor con carrusel (`app-gallery [compact]`).
- **Datos sensibles:** nunca credenciales PPPoE en la ficha; Wi-Fi con `app-secret-value`. El técnico no ve Historial ni Comunicaciones.
- **Sin textos técnicos de servidor** en la interfaz (nada de «el servidor lo avisa»). Mensajes para el usuario común.
- **Selectores, no números escritos,** cuando las opciones son pocas (año de factura).
- **Eliminar** va dentro de la edición, no en la ficha.
- **Kit:** lo visual y las animaciones se afinan después; pieza nueva = entrada en `/_design` + test.
- **Formato:** no correr `prettier --write` sobre carpetas enteras (el repo no sigue el ancho por defecto y reescribe cientos de líneas); editar a mano.
- **Servidor:** solo lectura salvo autorización explícita por cada cambio con el diff mostrado; solo a `refactorizaciones-hexagonales` y `checkpoints-refactorizaciones`, avance rápido, sin `--force`, sin merges, nunca `main`. Nunca leer su `.env` ni correrlo contra datos reales (URL falsa para prisma/jest).
- **Pruebas del servidor:** las suites que fallan por ESM cargan con `NODE_OPTIONS=--experimental-vm-modules`.
- **Trampas conocidas:** en Bash los heredocs con comillas fallan (usar Write); errores de plantilla solo salen en el dev-server o `ng build`, no en `tsc`; peticiones sin responder bloquean `whenStable` en pruebas; el puerto 4200 puede ser del servidor del dueño (comprobar la hora de inicio antes de matar nada); `tsc` del servidor falla en `test/app.e2e-spec.ts` (preexistente); `app:test` puede fallar una vez por lentitud: repetir.

### Lo que quedó construido

- **`libs/features/dashboard`:** `/inicio?tab=resumen|finanzas|clientes|operacion` y `/tecnico/inicio`.
  Filtros `meses`, `agrupar`, `preset`, `desde`, `hasta` en la URL.
- **`libs/core/tickets`:** modelos, api, queries y mapas de etiqueta y tono. **El módulo 9 los reutiliza.**
- **`libs/core/realtime`:** `RealtimeService` e `injectInvalidateOn` (el evento solo invalida).
- **`libs/shared/models`:** `Referencia`, `PrioridadTicket`, `EstadoTicket`, `EstadoCobranzaCliente`, `Paginated`, `ListQuery`.
- **Kit nuevo:** `app-stat-group` (con `[bar]`), `app-item-list`, `[appSpan]`, `app-card [link]`,
  `app-stat-card [link]`, paleta `--app-chart-1…6`, datos anteriores en `app-data-state`,
  `formatStat`, `formatDuration`, `formatPeriodKey`, `formatDateRange`, `formatCompactNumber`.
- Dependencia nueva, aprobada: `socket.io-client`.

## 3. Cómo se trabaja

### Ritmo y pausas

1. **Revisar** el módulo en el servidor: primero `git fetch` y trabajar sobre lo más reciente; leer el código (controlador, DTO, presenter), cambios de contrato y eventos. No fiarse solo de `docs/api`.
2. **Presentar** rutas, pantallas, piezas del kit que faltan, DTOs (qué se reutiliza) y decisiones. **Parar y esperar.**
3. Si hay una duda de diseño sin convención escrita: investigar, proponer en la guía y **esperar aprobación** antes de construir.
4. Construir: piezas del kit (entrada en `/_design` y test) → `data-access` → pantallas → tests.
5. **Verificar:** `npm run check`, `npm run e2e` y **mirar capturas** en escritorio, oscuro y 360 px.
6. Informar y **parar**. El dueño revisa antes de seguir.

- Si el dueño pregunta "¿qué sugieres?": responder con recomendación, boceto y costo, **sin construir** hasta que diga.
- Respuestas en español, cortas y claras, diciendo lo que no se probó o quedó fuera.

### Permisos

- Commits y push: **solo si el dueño lo pide en ese momento.** `checkpoints` se mueve solo cuando lo pide.
- Dependencias: preguntar. Servidor: solo lectura, sin leer su `.env` ni levantarlo contra datos reales.

### Criterios que pidió el dueño

- **DTOs sin duplicar**, con nombres idóneos; si uno es idéntico a otro, se reutiliza. Reutilizar solo si coinciden forma **y** significado.
- **El servidor dice qué se pinta** (formas, gráficas, `acciones`, sockets); la UI decide cómo, idiomáticamente.
- Pantallas legibles, seccionadas, sin desperdiciar espacio y que no se vean planas.
- **Navegación** (1-dic): las pantallas de inicio no llevan retorno ni migas; las demás sí, sin gastar alto. Ver patrones §2.

### De los módulos 9, 10 y 11

- Librerías nuevas: `features/tickets`, `features/soporte-metas`, `features/facturacion` y `core/facturacion` (etiquetas de factura y método de pago, antes en `clientes`).
- Kit nuevo: `app-activity-feed`, `app-signature-pad` y `app-signature-image`, `app-print-sheet` (`a4` y `ticket` de 80 mm), `app-date-range`, miniaturas y `compact` en `app-file-upload`, `removable` en `app-gallery`, `[limit]` en los combobox, contador en `app-segmented`.
- Imprimir: una ruta `…/imprimir` o `…/boleta` con `app-print-sheet` y la impresión del navegador; sin `pdfmake`. El papel de 80 mm se comprueba generando el PDF con Playwright (ancho y número de páginas).
- Botones de una ficha: salen de `acciones` y banderines del servidor (tickets); si el servidor no los manda, de un permiso (`FACTURAS_ADMINISTRAR`).
- Descarga de reporte: `responseType: 'blob'`, `downloadBlob`, botón con `[loading]` y el error por `codigo`.
- El dueño pide listas con celdas de dos líneas, foto del técnico y pestañas con total; si falta un dato para eso, se propone el cambio de servidor con su diff.

## 4. Lo que dejó el módulo 2 (patrón de CRUD a copiar)

- `libs/features/sectores`: `data-access` (una fábrica de mutaciones que invalida al terminar, bien o mal),
  `ui/<entidad>.columns.ts`, `<entidad>-form.ts` (alta y "solo lo cambiado"), `<entidad>-dialog.ts` y
  `pages/<entidad>-list.page.ts` sobre `app-crud-page`.
- `libs/core/catalogs`: departamentos y municipios. Zonas, planes, técnicos y opciones de sector van aquí.
- Kit: `app-crud-page` con `backLink`, `appPageFilters`, `clickableRows` y `appEmptyActions`;
  `AppMenuItem.hint`; `numberColumn` con `link`.
- Librería nueva: copiar los archivos de configuración de otra y agregar solo el alias (sin el generador de Nx).
  Un `nx serve` ya abierto no ve el alias nuevo: hay que reiniciarlo.

### Del módulo 3

- Dos listas en una sección: `app-page` + `app-segmented appPageTabs` + un panel por vista (`ui/*-panel.ts`).
  El panel expone `abrir()` para la acción de la cabecera.
- Error del servidor sin `campos` que pertenece a un input: devolverlo desde `submit()` con su `fieldTree`.

### Del módulo 4 (primer alta y edición en página: el patrón para lo grande)

- Rutas `<seccion>`, `<seccion>/nuevo`, `<seccion>/:id/editar` con `unsavedChangesGuard`; la página expone `unsaved`.
- Alta: `markSaved`, toast y `navigateByUrl(lista, { replaceUrl: true })`. Edición: `history.back(lista)`, que conserva filtros.
- Edición: ver la receta en patrones §10 (no pisar lo escrito).
- Formulario primero en el DOM y lo secundario después (`app-grid` + `appSpan`): `app-split` pone el lateral arriba en móvil.
- `whenStable()` no termina en un spec con una petición abierta: ceder el turno con `setTimeout`.

### Del módulo 5

- Corte: página con `askPassword` al guardar; la acción deja el diálogo abierto salvo rechazo de la zona (`pages/zona-corte.page.ts`).
- Permiso que el coordinador no debe heredar: agregarlo solo en la entrada `ADMIN` de `ROLE_PERMISSIONS`.
- Que la contraseña "se pida" no prueba que el servidor la compruebe: buscar en el caso de uso `reautenticacion.confirmar`.

### Del módulo 6

- Una librería con dos rutas del shell (`USUARIOS_ROUTES`, `PERFIL_ROUTES`): el `index.ts` exporta ambas.
- Acciones de una entidad que comparten lista y ficha: `injectUsuarioAcciones()` devuelve el menú ("⋯") y las señales de sus diálogos; `nv-usuario-dialogos` los pinta.
- Formulario de contraseña reutilizable (`ui/contrasena-form.ts`): no sabe de rutas, recibe `guardar`; sirve en diálogo y en página.
- Un `<input type="file">` no va en una feature: se usa el kit (`app-file-upload` para listas, `app-image-upload` para foto o portada, que ya encuadra con `app-image-crop-dialog`; ese diálogo sirve solo para cualquier imagen).
- Dentro de `appDataReady` la variable es `any`: indexar un `Record` con ella no compila; usar un método tipado.
- `AppStatusStyle.label` es opcional: para armar opciones, `label ?? valor`.

## 5. Pendientes conocidos

- Módulos 9, 10 y 11: ninguno probado contra el servidor real (lista en el checklist de cada uno).
- La búsqueda de las tablas muestra dos «X» para limpiar (la del navegador y la del kit).
- Módulo 6: avatar en la barra superior (el token no lo trae; saldría de `/usuarios/yo`).

- Resuelto 1-dic (`zona-facturacion #7`, `cobranza #4`, subidos): el corte de zona y aprobar/reintentar lotes no comprobaban la contraseña. Al migrar cobranza (módulo 13), aprobar y reintentar envían `{ contrasenaActual }` con `passwordConfirmation()`. Probado solo con pruebas del servidor, no por HTTP.

- Probar el dashboard y el tiempo real contra el backend local de pruebas y por rol (solo con datos simulados).
- Campos del servidor que el dashboard no pinta: anotados en el checklist, módulo 1.
- Clientes por ubicación: con decenas de sectores la gráfica crece demasiado; quizá tabla.
- Enlaces del dashboard a módulos sin migrar caen en la página "pendiente".
- Módulo 8: comprobar que `/clientes?estadoCobranza=` excluye desinstalados como el dashboard.
- Relieve: sin probar en un equipo modesto (el vidrio de la barra y los paneles es lo que más puede costar). El kit no activa gráficas de pastel en ECharts.
- Ficha del cliente («Tipo de pago»): comprobar que no sale en blanco (las celdas de tabla vacías ya pintan «—» desde 9a).
- `app-data-table` todavía reemplaza los datos por el error si falla una actualización; mide más de 250 líneas.
- Bundle inicial ≈930 kB: sobre el aviso de 800 kB (error en 1.2 MB).
- `eventos-tiempo-real.md` del servidor dice que Socket.IO reintenta tras rechazar el handshake; no lo hace (corregir allá).

## 6. Trampas de este equipo

- Pruebas lanzadas desde una ruta con `c:` en minúscula (la terminal de VSCode) fallan con «Component 'AppPage' is not resolved»: en PowerShell, `Set-Location "C:\…"` antes de `npm run check`.
- En Bash, un `cat > /dev/null` sin entrada se queda esperando para siempre.
- Comandos Bash largos con heredoc fallan sin aplicar nada: escribir el script con la herramienta de archivos y ejecutarlo. No hay Python: los parches se hacen con scripts `.mjs`.
- El generador de Nx reformatea `eslint.config.mjs` y `tsconfig.base.json`: copiarlos antes, restaurar y agregar solo el alias.
  Además crea un componente de ejemplo y README que se borran; una librería sin specs falla en `test`.
- Detener `nx serve` deja un proceso hijo ocupando el puerto: comprobarlo. Un `npm start` del dueño no se toca; usar otro puerto.
- `e2e` reutiliza lo que haya en el 4200.
- La ruta temporal lleva un apóstrofo y rompe las comillas de Bash: escribir los scripts a archivo y pasar la ruta con `cygpath`.
- Una librería sin specs falla en `test`; una comilla invertida en un comentario de un `template:` rompe el build.
- `npm run check` puede fallar por tiempos con un servidor de desarrollo corriendo: repetir y, si insiste, investigar.
- Capturas sin backend: Playwright con `page.route(/\/api\//)` simulado y sesión falsa en `localStorage['nova:sesion']`.
  Esperar a que recompile antes de capturar.
- ECharts 6: no usar `grid.containLabel`; con leyenda abajo, `grid.bottom: 56`.


## 20b (aprobado y comiteado 9713ced, 7-dic): En vivo
- `/tracking/en-vivo` (segmentado «Jornadas | En vivo»): cifras por señal, mapa con una marca por técnico (iniciales y color), tabla y ficha del elegido con «Ver la jornada de hoy».
- Datos: `GET /real-time-location/tracking/realtime`; `tracking:ubicacion-actualizada` reemplaza la fila en la caché (el mapa solo mueve la marca; conserva el teléfono que el evento no trae), `tracking:estado-cambiado` y reconexión vuelven a pedir; respaldo de 60 s. Señal (criterio de la UI): <3 min en línea, <10 demorado, más sin señal.
- Mapa de Google: `app-route-map` (recorrido) y `app-live-map` (marcas), ambos en `@defer`, una instancia, híbrido por defecto. Llave en `environment.googleMapsApiKey`; token `GOOGLE_MAPS_API_KEY` en `@nova/core/theme` (importarlo desde `@nova/app` en el arranque subía el peso inicial de 1,0 a 1,48 MB).
- La llave local de desarrollo está en `environment.development.ts` con `git update-index --skip-worktree` (no se comitea).
- Probado con API inventada (sin socket real: el movimiento por evento solo tiene prueba de la función que aplica el punto).


## Módulo 21 (aprobado, 7-dic): Notificaciones
- Campana en la barra superior y bandeja `/notificaciones`. Datos en `@nova/core/notificaciones` (api, queries, mapa referencia→ruta, campana) porque el shell los usa; la página de la bandeja en `@nova/features/notificaciones`.
- Confirmación: marcar todas y descartar (una o todas); no al abrir una (es leerla). Sin conexión real de socket probada (solo API inventada).
- Pendiente de decidir: quitar «Bot» del menú.

## Módulo 22 (aprobado, 7-dic): Tareas programadas
- `/tareas` (`@nova/features/tareas`): registro de ejecuciones (filtros estado, zona y días en la URL; búsqueda por clave) con panel lateral del detalle (resumen, errores y elementos que fallaron). `ADMIN` y `SUPER_ADMIN` lo ven (`TAREAS_VER`).
- Pestaña «Ejecutar ahora» (`?tab=manuales`, solo `SUPER_ADMIN`, `TAREAS_EJECUTAR`): las tareas salen de `GET /manuales` (nada copiado); ejecutar pide contraseña y dice si se ejecutó u omitió. **Ejecutar es real en el servidor: se probó solo con API inventada (demo en el scratchpad).**
- La lista se refresca cada 10 s mientras haya una ejecución en curso; no hay socket para este módulo. `abandonada` se muestra como estado propio.
- No probado: servidor real, 409 `TAREA_PROGRAMADA_EN_CURSO` y 403 `NO_MANUAL` solo por contrato.

## Módulo 24 (aprobado, 7-dic): Créditos
- **24a aprobado 7-dic** (`@nova/features/creditos`): `/creditos` con etapas y contadores del servidor, `/creditos/:id` con pestañas cuotas, moras, pagos y calificación del cliente; registrar pago (drawer), pagar mora y eliminar pago (contraseña; permiso `CREDITOS_ELIMINAR_PAGO`, solo `SUPER_ADMIN`/`ADMIN`). El detalle solo acepta ids numéricos.
- **24b aprobado 7-dic**: `/creditos/nuevo` (`?clienteId=` lo preselecciona; cuotas a medida solo con frecuencia «A medida»; sin vista previa de cuotas, las calcula el servidor), pestaña «Expediente» del detalle y `/creditos/expediente/:clienteId` (el PUT reemplaza datos y referencias). Subir archivos crea el expediente si no existe. Quitar archivos y eliminar el expediente: `CREDITOS_EXPEDIENTE_QUITAR` (oficina hacia arriba, no el cobrador). Los archivos son enlaces públicos del CDN.
- **24c aprobado 7-dic** (sin comitear; el módulo completo queda sin comitear): plantillas legales (`CREDITOS_PLANTILLAS_ADMINISTRAR`, solo `SUPER_ADMIN`/`ADMIN`; los demás roles de crédito las leen), documento imprimible `/creditos/:id/documento` y contrato guardado (`CREDITOS_CONTRATO_GESTIONAR`, oficina hacia arriba). Variables `{{clave}}` validadas contra `GET /plantillas-legales/variables`. Un contrato guardado queda como texto fijo; no hay firma. Menú: «Plantillas legales» bajo Créditos.
- Pendientes del servidor (no tocados): el cron de mora solo mira créditos `ACTIVO` y nunca pone `EN_MORA`; fechas de créditos viejos a 00:00 UTC (se ven un día antes); eliminar pago es borrado duro sin motivo; contrato sin flujo de firma. K17 (PDF) no hizo falta: se imprime desde el navegador.
- Sin socket para créditos: se refresca al volver a la pestaña.
- Servidor local del dueño debe estar en `9d76a4a` (`git pull --ff-only` y reiniciar). Probado solo con API inventada.

## Módulo 23 (aprobado, 7-dic): Reportes
- `/reportes` (`@nova/features/reportes`, permiso `REPORTES_VER`): cinco pestañas en `?tab=` (clientes, facturación, tickets, cobranza, tickets por día). Cada una arma sus filtros con los catálogos del servidor y descarga un Excel; los vacíos no se envían.
- **Módulo 25, refactor y reportes nuevos (cerrado 8-dic):** `/reportes` tiene 9 pestañas en `?tab=` (clientes, facturación, tickets, cobranza, morosidad, ingresos por plan, matriz de pagos, clientes y PPPoE, productividad técnica). Servidor `excel-reports #1–#9` (`8095d62` a `feb18c7`, rama `refactorizaciones-hexagonales`): escritor de Excel con formatos, totales, filtros y color por celda; roles de oficina; módulos viejos `generate-reports` y `reports` retirados (el React que los llame dará 404). Sin hacer: reportes de créditos y de campañas de WhatsApp. Falta probar contra el servidor y datos reales; las consultas de los reportes nuevos no se han ejecutado contra la base. La UI del 25 está sin commit. Ver checklist §25.
- Todos los reportes son `GET` de solo lectura: no piden confirmación. Los POST por ids (historial de pagos, exportar info) ya no existen; la matriz de pagos (`clienteIds`) los reemplaza.
- Faltan filtros menores: `clienteId`, `creadorIds` y `rutaIds` de facturación; `clienteId` de tickets.
- **Riesgo conocido del servidor:** `POST /generate-reports/cobranza` valida `@IsDate()` sin transformar el JSON; la UI envía instantes ISO (`…T00:00:00.000Z`) pero puede dar 400. Cualquier arreglo del servidor necesita tu autorización. Los estados de ticket usan `PENDIENTE_REVISION` (la bandeja lo llama «En revisión»).
- Probado solo con API inventada (descarga, filtros enviados, error 400 visible). No probado: los Excel reales, el 400 de cobranza.
