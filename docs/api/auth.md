# auth

## `AuthController`

Código: `src/auth/auth.controller.ts`

### POST /auth/login-user

- Acceso: Public · LimitarIntentosLogin
- Código: HttpStatus.OK
- Body `LoginDto`:
    - `correo`: `string` — IsEmail, IsString
    - `contrasena`: `string` — IsString, MinLength(8)
    - `plataforma?`: `'WEB' | 'ANDROID'` — IsIn(['WEB', 'ANDROID'])
    - `instalacionId?`: `string` — IsString, MaxLength(200)
- Responde: `{ access_token: string; refresh_token: string; token_type: 'Bearer'; expires_in: number; user: { id: number; nombre: string; correo: string; rol: string; activo: boolean; empresaId: number; avatarUrl: null | string; portadaUrl: null | string } }`

### POST /auth/refresh

- Acceso: Public · LimitarIntentosRefresh
- Código: HttpStatus.OK
- Body `RefreshDto`:
    - `refresh_token`: `string` — IsString, MaxLength(256)
- Responde: `{ access_token: string; refresh_token: string; token_type: 'Bearer'; expires_in: number }`

### POST /auth/reautenticar

- Acceso: LimitarIntentosReautenticacion
- Código: HttpStatus.OK
- Body `ReautenticarDto`:
    - `contrasena`: `string` — IsString, MinLength(1), MaxLength(512)
- Responde: `{ reautenticacion_vigente_hasta: string; access_token: string; token_type: 'Bearer'; expires_in: number }`

### POST /auth/logout

- Acceso: cualquier sesión
- Código: HttpStatus.OK
- Responde: `{ revocada: boolean }`

### GET /auth/sesiones

- Acceso: cualquier sesión
- Responde: `({ actual: boolean; ip: null | string; id: string; plataforma: 'WEB' | 'ANDROID'; instalacionId: null | string; userAgent: null | string; creadaEn: ISO; ultimaActividadEn: ISO; expiraInactividadEn: ISO; expiraAbsolutaEn: ISO })[]`

### POST /auth/sesiones/cerrar-otras

- Acceso: cualquier sesión
- Código: HttpStatus.OK
- Responde: `{ revocadas: number }`

### DELETE /auth/sesiones/:id

- Acceso: cualquier sesión
- Código: HttpStatus.OK
- Ruta `id`: `string`
- Responde: `{ revocada: boolean }`

### GET /auth/profile

- Acceso: cualquier sesión
- Código: HttpStatus.OK
- Responde: `{ id: number; nombre: string; correo: string; rol: string; activo: boolean; empresaId: number; avatarUrl: null | string; portadaUrl: null | string }`
