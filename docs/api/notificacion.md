# notificacion

## `DispositivoPushController`

Código: `src/modules/notificacion/presentation/http/dispositivo-push.controller.ts`

### PUT /push-dispositivos/:instalacionId

- Acceso: cualquier sesión
- Ruta `instalacionId`: `string`
- Body `RegistrarDispositivoPushDto`:
    - `token`: `string` — IsString, MinLength(20), MaxLength(4096)
    - `nombreDispositivo?`: `string` — IsString, MaxLength(120)
    - `modeloDispositivo?`: `string` — IsString, MaxLength(120)
    - `versionApp?`: `string` — IsString, MaxLength(40)
- Responde: `{ instalacionId: string; plataforma: string; activo: boolean; registradoEn: string }`

### DELETE /push-dispositivos/:instalacionId

- Acceso: cualquier sesión
- Ruta `instalacionId`: `string`
- Responde: `{ instalacionId: string; revocado: boolean }`

## `NotificacionController`

Código: `src/modules/notificacion/presentation/http/notificacion.controller.ts`

### GET /notificaciones

- Acceso: cualquier sesión
- Query `ListarNotificacionesQueryDto`:
    - `categorias?`: `('SISTEMA' | 'FACTURACION' | 'COBRANZA' | 'SOPORTE' | 'RUTA_COBRO' | 'CLIENTE' | 'BOT' | 'OTROS')[]` — ComoArreglo, IsEnum(CategoriaNotificacion)
    - `severidades?`: `('INFO' | 'EXITO' | 'ALERTA' | 'ERROR' | 'CRITICA')[]` — ComoArreglo, IsEnum(SeveridadNotificacion)
    - `noLeidas?`: `boolean` — ComoBooleano, IsBoolean
    - `desde?`: `string` — Matches(FECHA), IsDateString
    - `hasta?`: `string` — Matches(FECHA), IsDateString
    - `page?`: `number` — IsInt, Min(1)
    - `limit?`: `number` — IsInt, Min(1), Max(LIMITE_MAXIMO)
    - `search?`: `string` — Recortar, IsString, MaxLength(255)
    - `sortDir?`: `'asc' | 'desc'` — IsIn(['asc', 'desc'])
- Responde: `{ data: ({ id: number; titulo: null | string; mensaje: string; categoria: 'SISTEMA' | 'FACTURACION' | 'COBRANZA' | 'SOPORTE' | 'RUTA_COBRO' | 'CLIENTE' | 'BOT' | 'OTROS'; severidad: 'INFO' | 'EXITO' | 'ALERTA' | 'ERROR' | 'CRITICA'; referencia: null | { tipo: string; id: number }; ruta: null | string; etiquetaAccion: null | string; creadaEn: string; leida: boolean; leidaEn: null | string })[]; meta: { total: number; page: number; limit: number; totalPages: number } }`

### GET /notificaciones/contadores

- Acceso: cualquier sesión
- Responde: `{ noLeidas: number }`

### POST /notificaciones/leer-todas

- Acceso: cualquier sesión
- Código: HttpStatus.OK
- Responde: `{ marcadas: number }`

### POST /notificaciones/descartar-todas

- Acceso: cualquier sesión
- Código: HttpStatus.OK
- Responde: `{ descartadas: number }`

### POST /notificaciones/:notificacionId/leer

- Acceso: cualquier sesión
- Código: HttpStatus.OK
- Ruta `notificacionId`: `number`
- Responde: `{ notificacionId: number }`

### DELETE /notificaciones/:notificacionId

- Acceso: cualquier sesión
- Ruta `notificacionId`: `number`
- Responde: `{ notificacionId: number }`
