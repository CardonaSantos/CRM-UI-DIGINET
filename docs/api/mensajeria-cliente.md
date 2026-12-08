# mensajeria-cliente

## `ComunicacionClienteController`

Código: `src/modules/mensajeria-cliente/presentation/http/comunicacion-cliente.controller.ts`

### GET /internet-customer/:id/comunicaciones

- Acceso: Roles: ROLES_SIN_TECNICO
- Ruta `id`: `number`
- Query `ListarComunicacionesClienteQueryDto`:
    - `tipos?`: `('FACTURA_GENERADA' | 'RECORDATORIO_1' | 'RECORDATORIO_2' | 'DIA_PAGO' | 'AVISO_MORA' | 'SUSPENSION' | 'REACTIVACION')[]` — ComoArreglo, IsEnum(TipoComunicacion)
    - `estados?`: `('PENDIENTE' | 'ENVIANDO' | 'ENVIADA' | 'FALLIDA' | 'OMITIDA' | 'NO_ENTREGABLE' | 'SIN_CONFIRMAR')[]` — ComoArreglo, IsEnum(EstadoComunicacion)
    - `desde?`: `string` — Matches(FECHA), IsDateString
    - `hasta?`: `string` — Matches(FECHA), IsDateString
    - `page?`: `number` — IsInt, Min(1)
    - `limit?`: `number` — IsInt, Min(1), Max(LIMITE_MAXIMO)
    - `search?`: `string` — Recortar, IsString, MaxLength(255)
    - `sortDir?`: `'asc' | 'desc'` — IsIn(['asc', 'desc'])
- Responde: `{ data: ({ id: number; tipo: 'FACTURA_GENERADA' | 'RECORDATORIO_1' | 'RECORDATORIO_2' | 'DIA_PAGO' | 'AVISO_MORA' | 'SUSPENSION' | 'REACTIVACION'; estado: 'PENDIENTE' | 'ENVIANDO' | 'ENVIADA' | 'FALLIDA' | 'OMITIDA' | 'NO_ENTREGABLE' | 'SIN_CONFIRMAR'; motivo: null | 'CLIENTE_ELIMINADO' | 'CLIENTE_SIN_RECORDATORIOS' | 'WHATSAPP_DESACTIVADO' | 'SIN_TELEFONO_VALIDO' | 'PLANTILLA_NO_CONFIGURADA' | 'REINTENTOS_AGOTADOS' | 'SIN_ENTREGA_EN_24_HORAS' | 'ENVIO_SIN_CONFIRMAR'; plantilla: null | string; destinos: string[]; intentos: number; errorCodigo: null | string; programadaPara: string; primerIntentoEn: null | string; enviadaEn: null | string; facturaInternetId: null | number; creadoEn: string })[]; meta: { total: number; page: number; limit: number; totalPages: number } }`

## `CampaniaWhatsappController`

Código: `src/modules/mensajeria-cliente/presentation/http/campania-whatsapp.controller.ts`

### GET /whatsapp-campaigns/tarifas

- Acceso: Roles: ROLES_OFICINA
- Responde: `{ moneda: string; marketing: null | number; servicio: null | number }`

### POST /whatsapp-campaigns/send-massive-message

- Acceso: Roles: ROLES_OFICINA
- Código: HttpStatus.ACCEPTED
- Body `EnviarCampaniaDto`:
    - `plantilla`: `string` — IsString, IsNotEmpty, MaxLength(512)
    - `idioma`: `string` — IsString, IsNotEmpty, MaxLength(20)
    - `clienteIds`: `number[]` — IsArray, ArrayMinSize(1), ArrayMaxSize(2000), IsInt, Min(1)
    - `imagenUrl?`: `string` — Recortar, IsUrl, MaxLength(2000)
- Responde: `{ id: number; plantilla: string; idioma: string; imagenUrl: null | string; estado: 'EN_CURSO' | 'COMPLETADA' | 'INTERRUMPIDA'; creadaEn: string; finalizadaEn: null | string; creadaPor: null | { id: number; nombre: string }; totales: { total: number; pendientes: number; enviados: number; fallidos: number; omitidos: number; sinConfirmar: number } }`

### GET /whatsapp-campaigns

- Acceso: Roles: ROLES_OFICINA
- Query `PaginacionQueryDto`:
    - `page?`: `number` — IsInt, Min(1)
    - `limit?`: `number` — IsInt, Min(1), Max(LIMITE_MAXIMO)
    - `search?`: `string` — Recortar, IsString, MaxLength(255)
    - `sortDir?`: `'asc' | 'desc'` — IsIn(['asc', 'desc'])
- Responde: `{ data: ({ id: number; plantilla: string; idioma: string; imagenUrl: null | string; estado: 'EN_CURSO' | 'COMPLETADA' | 'INTERRUMPIDA'; creadaEn: string; finalizadaEn: null | string; creadaPor: null | { id: number; nombre: string }; totales: { total: number; pendientes: number; enviados: number; fallidos: number; omitidos: number; sinConfirmar: number } })[]; meta: { total: number; page: number; limit: number; totalPages: number } }`

### GET /whatsapp-campaigns/:campaniaId

- Acceso: Roles: ROLES_OFICINA
- Ruta `campaniaId`: `number`
- Responde: `{ id: number; plantilla: string; idioma: string; imagenUrl: null | string; estado: 'EN_CURSO' | 'COMPLETADA' | 'INTERRUMPIDA'; creadaEn: string; finalizadaEn: null | string; creadaPor: null | { id: number; nombre: string }; totales: { total: number; pendientes: number; enviados: number; fallidos: number; omitidos: number; sinConfirmar: number } }`

### GET /whatsapp-campaigns/:campaniaId/envios

- Acceso: Roles: ROLES_OFICINA
- Ruta `campaniaId`: `number`
- Query `ListarEnviosCampaniaQueryDto`:
    - `estado?`: `'PENDIENTE' | 'ENVIANDO' | 'ENVIADO' | 'FALLIDO' | 'OMITIDO' | 'SIN_CONFIRMAR'` — IsEnum(EstadoEnvio)
    - `page?`: `number` — IsInt, Min(1)
    - `limit?`: `number` — IsInt, Min(1), Max(LIMITE_MAXIMO)
    - `search?`: `string` — Recortar, IsString, MaxLength(255)
    - `sortDir?`: `'asc' | 'desc'` — IsIn(['asc', 'desc'])
- Responde: `{ data: ({ id: number; clienteId: number; cliente: string; telefono: null | string; estado: 'PENDIENTE' | 'ENVIANDO' | 'ENVIADO' | 'FALLIDO' | 'OMITIDO' | 'SIN_CONFIRMAR'; motivo: null | string; detalle: null | string; intentadoEn: null | string })[]; meta: { total: number; page: number; limit: number; totalPages: number } }`

### POST /whatsapp-campaigns/:campaniaId/reanudar

- Acceso: Roles: ROLES_OFICINA
- Código: HttpStatus.ACCEPTED
- Ruta `campaniaId`: `number`
- Responde: `{ id: number; plantilla: string; idioma: string; imagenUrl: null | string; estado: 'EN_CURSO' | 'COMPLETADA' | 'INTERRUMPIDA'; creadaEn: string; finalizadaEn: null | string; creadaPor: null | { id: number; nombre: string }; totales: { total: number; pendientes: number; enviados: number; fallidos: number; omitidos: number; sinConfirmar: number } }`

## `MensajeBotController`

Código: `src/modules/mensajeria-cliente/presentation/http/mensaje-bot.controller.ts`

### POST /mensajeria-cliente/bot/mensajes

- Acceso: cualquier sesión
- Código: HttpStatus.NO_CONTENT
- Body `AvisarMensajeBotDto`:
    - `wamid`: `string` — IsString, IsNotEmpty, MaxLength(255)
- Responde: `void`

## `PlantillaWhatsappController`

Código: `src/modules/mensajeria-cliente/presentation/http/plantilla-whatsapp.controller.ts`

### GET /whatsapp-template

- Acceso: Roles: ROLES_OFICINA
- Query `ListarPlantillasQueryDto`:
    - `name?`: `string` — IsString
    - `language?`: `string` — IsString
    - `category?`: `'MARKETING' | 'UTILITY' | 'AUTHENTICATION'` — IsEnum(CategoriaPlantilla)
    - `status?`: `'APPROVED' | 'PENDING' | 'REJECTED' | 'PAUSED' | 'DISABLED' | 'IN_APPEAL' | 'PENDING_DELETION'` — IsEnum(EstadoPlantilla)
    - `limit?`: `number` — IsInt, Min(1), Max(100)
    - `after?`: `string` — IsString
- Responde: `{ data: ({ id: string; name: string; status: string; category: string; language: string; components: ({ type: string; format?: string; text?: string; example?: { body_text?: string[][]; header_text?: string[]; header_handle?: string[] }; buttons?: ({ type: string; text: string; url?: string; phone_number?: string; example?: string | string[] })[] })[] })[]; meta: { siguiente: null | string } }`

### POST /whatsapp-template

- Acceso: Roles: ROLES_ADMINISTRACION
- Body `CrearPlantillaDto`:
    - `name`: `string` — IsString, Matches(/^[a-z0-9_]+$/)
    - `language?`: `string` — IsString
    - `category`: `'MARKETING' | 'UTILITY' | 'AUTHENTICATION'` — IsEnum(CategoriaPlantilla)
    - `components`: `({ type: 'HEADER' | 'BODY' | 'FOOTER' | 'BUTTONS' | 'CAROUSEL'; format?: 'TEXT' | 'IMAGE' | 'VIDEO' | 'DOCUMENT'; text?: string; example?: { body_text?: string[][]; header_text?: string[]; header_handle?: string[] }; …` — IsArray, ValidateNested
- Responde: `{ id: string; status: string; category: null | string }`

### POST /whatsapp-template/utility/image

- Acceso: Roles: ROLES_ADMINISTRACION
- Body `CrearPlantillaImagenDto`:
    - `name`: `string` — IsString, Matches(/^[a-z0-9_]+$/)
    - `language?`: `string` — IsString
    - `headerHandle?`: `string` — IsString
    - `bodyText`: `string` — IsString, IsNotEmpty
    - `bodyExample`: `string[][]` — IsArray
    - `footerText?`: `string` — IsString
- Responde: `{ id: string; status: string; category: null | string }`

### POST /whatsapp-template/media-handle

- Acceso: Roles: ROLES_ADMINISTRACION
- Multipart: `FileInterceptor('file', { limits: { fileSize: TAMANO_MAXIMO_IMAGEN } })`
- Archivo `file`: `unknown`
- Responde: `{ handle: string; fileName: string; mimeType: string; size: number }`

### DELETE /whatsapp-template/meta/name/:name

- Acceso: Roles: ROLES_ADMINISTRACION
- Ruta `name`: `string`
- Responde: `{ name: string; eliminada: boolean }`

## `WebhookMetaController`

Código: `src/modules/mensajeria-cliente/presentation/http/webhook-meta.controller.ts`

### GET /whatsapp-meta/webhook

- Acceso: Public
- Query `hub.mode`: `string`
- Query `hub.verify_token`: `string`
- Query `hub.challenge`: `string`
- Responde: `{ send: {}; json: {}; jsonp: {}; headersSent: boolean; locals: Record<string, unknown>; charset: string; app: { get: {}; router: { all: {}; get: {}; post: {}; put: {}; delete: {}; patch: {}; options: {}; head: {}; query?: {}; checkout: {}; connect: {}; copy: {}; lock: {}; merge: {}; mkactivity: {}; mkcol: {}; move: {}; m-search: {}; notify: {}; propfind: {}; proppatch: {}; purge: {}; report: {}; search: {}; subscribe: {}; trace: {}; unlock: {}; unsubscribe: {}; link: {}; unlink: {}; use: {}; stack: { route?: IRoute; name: string; params?: Record<string, unknown>; keys: string[]; path?: string; method: string; regexp: RegExp; handle: {} }[] }; settings: unknown; resource: unknown; map: unknown; locals: Record<string, unknown>; routes: unknown; _router: unknown; use: {}; on: {}; mountpath: string | string[]; all: {}; post: {}; put: {}; delete: {}; patch: {}; options: {}; head: {}; query?: {}; checkout: {}; connect: {}; copy: {}; lock: {}; merge: {}; mkactivity: {}; mkcol: {}; move: {}; m-search: {}; notify: {}; propfind: {}; proppatch: {}; purge: {}; report: {}; search: {}; subscribe: {}; trace: {}; unlock: {}; unsubscribe: {}; link: {}; unlink: {}; stack: { route?: { path: string; stack: ILayer[]; all: {}; get: {}; post: {}; put: {}; delete: {}; patch: {}; options: {}; head: {}; checkout: {}; copy: {}; lock: {}; merge: {}; mkactivity: {}; mkcol: {}; move: {}; m-search: {}; notify: {}; purge: {}; report: {}; search: {}; subscribe: {}; trace: {}; unlock: {}; unsubscribe: {} }; name: string; params?: Record<string, unknown>; keys: string[]; path?: string; method: string; regexp: { source: string; global: boolean; ignoreCase: boolean; multiline: boolean; lastIndex: number; flags: string; sticky: boolean; unicode: boolean; dotAll: boolean }; handle: {} }[] }; req: { accepted:…`

### POST /whatsapp-meta/webhook

- Acceso: Public
- Responde: `{ send: {}; json: {}; jsonp: {}; headersSent: boolean; locals: Record<string, unknown>; charset: string; app: { get: {}; router: { all: {}; get: {}; post: {}; put: {}; delete: {}; patch: {}; options: {}; head: {}; query?: {}; checkout: {}; connect: {}; copy: {}; lock: {}; merge: {}; mkactivity: {}; mkcol: {}; move: {}; m-search: {}; notify: {}; propfind: {}; proppatch: {}; purge: {}; report: {}; search: {}; subscribe: {}; trace: {}; unlock: {}; unsubscribe: {}; link: {}; unlink: {}; use: {}; stack: { route?: IRoute; name: string; params?: Record<string, unknown>; keys: string[]; path?: string; method: string; regexp: RegExp; handle: {} }[] }; settings: unknown; resource: unknown; map: unknown; locals: Record<string, unknown>; routes: unknown; _router: unknown; use: {}; on: {}; mountpath: string | string[]; all: {}; post: {}; put: {}; delete: {}; patch: {}; options: {}; head: {}; query?: {}; checkout: {}; connect: {}; copy: {}; lock: {}; merge: {}; mkactivity: {}; mkcol: {}; move: {}; m-search: {}; notify: {}; propfind: {}; proppatch: {}; purge: {}; report: {}; search: {}; subscribe: {}; trace: {}; unlock: {}; unsubscribe: {}; link: {}; unlink: {}; stack: { route?: { path: string; stack: ILayer[]; all: {}; get: {}; post: {}; put: {}; delete: {}; patch: {}; options: {}; head: {}; checkout: {}; copy: {}; lock: {}; merge: {}; mkactivity: {}; mkcol: {}; move: {}; m-search: {}; notify: {}; purge: {}; report: {}; search: {}; subscribe: {}; trace: {}; unlock: {}; unsubscribe: {} }; name: string; params?: Record<string, unknown>; keys: string[]; path?: string; method: string; regexp: { source: string; global: boolean; ignoreCase: boolean; multiline: boolean; lastIndex: number; flags: string; sticky: boolean; unicode: boolean; dotAll: boolean }; handle: {} }[] }; req: { accepted:…`
