# usuario

## `MiPerfilController`

Código: `src/modules/usuario/presentation/http/mi-perfil.controller.ts`

### GET /usuarios/yo

- Acceso: cualquier sesión
- Responde: `{ id: number; nombre: string; correo: string; telefono: null | string; rol: 'SUPER_ADMIN' | 'ADMIN' | 'COORDINADOR_OPERACIONES' | 'OFICINA' | 'TIENDA' | 'TECNICO' | 'COBRADOR'; perfil: { bio: null | string; avatarUrl: null | string; portadaUrl: null | string; notificarWhatsApp: boolean; notificarPush: boolean; notificarSonido: boolean } }`

### PATCH /usuarios/yo

- Acceso: cualquier sesión
- Body `ActualizarMiPerfilDto`:
    - `nombre?`: `string` — IsString, MaxLength(160)
    - `telefono?`: `null | string` — IsString, MaxLength(30)
    - `bio?`: `null | string` — IsString, MaxLength(2000)
    - `notificarWhatsApp?`: `boolean` — IsBoolean
    - `notificarPush?`: `boolean` — IsBoolean
    - `notificarSonido?`: `boolean` — IsBoolean
- Responde: `{ id: number; nombre: string; correo: string; telefono: null | string; rol: 'SUPER_ADMIN' | 'ADMIN' | 'COORDINADOR_OPERACIONES' | 'OFICINA' | 'TIENDA' | 'TECNICO' | 'COBRADOR'; perfil: { bio: null | string; avatarUrl: null | string; portadaUrl: null | string; notificarWhatsApp: boolean; notificarPush: boolean; notificarSonido: boolean } }`

### PATCH /usuarios/yo/contrasena

- Acceso: OperacionSensible
- Body `CambiarContrasenaUsuarioDto`:
    - `contrasenaActual`: `string` — IsString, IsNotEmpty, MaxLength(512)
    - `contrasenaNueva`: `string` — IsString, MinLength(8), MaxLength(200)
- Responde: `{ sesionesCerradas: number }`

### PUT /usuarios/yo/:imagen

- Acceso: cualquier sesión
- Multipart: `FileInterceptor('imagen', { limits: { fileSize: MAXIMO_BYTES_IMAGEN_PERFIL + 2 * 1024 * 1024 }, })`
- Ruta `imagen`: `'avatar' | 'portada'`
- Archivo `archivo`: `unknown`
- Responde: `{ id: number; nombre: string; correo: string; telefono: null | string; rol: 'SUPER_ADMIN' | 'ADMIN' | 'COORDINADOR_OPERACIONES' | 'OFICINA' | 'TIENDA' | 'TECNICO' | 'COBRADOR'; perfil: { bio: null | string; avatarUrl: null | string; portadaUrl: null | string; notificarWhatsApp: boolean; notificarPush: boolean; notificarSonido: boolean } }`

### DELETE /usuarios/yo/:imagen

- Acceso: cualquier sesión
- Ruta `imagen`: `'avatar' | 'portada'`
- Responde: `{ id: number; nombre: string; correo: string; telefono: null | string; rol: 'SUPER_ADMIN' | 'ADMIN' | 'COORDINADOR_OPERACIONES' | 'OFICINA' | 'TIENDA' | 'TECNICO' | 'COBRADOR'; perfil: { bio: null | string; avatarUrl: null | string; portadaUrl: null | string; notificarWhatsApp: boolean; notificarPush: boolean; notificarSonido: boolean } }`

## `UsuarioController`

Código: `src/modules/usuario/presentation/http/usuario.controller.ts`

### GET /usuarios

- Acceso: Roles: ROLES_ADMINISTRACION
- Query `ListarUsuariosQueryDto`:
    - `roles?`: `('SUPER_ADMIN' | 'ADMIN' | 'COORDINADOR_OPERACIONES' | 'OFICINA' | 'TIENDA' | 'TECNICO' | 'COBRADOR')[]` — ComoArreglo, IsEnum(RolUsuario)
    - `estados?`: `('ACTIVO' | 'INACTIVO' | 'ELIMINADO')[]` — ComoArreglo, IsEnum(EstadoUsuario)
    - `sortBy?`: `'nombre' | 'correo' | 'rol' | 'creadoEn'` — IsEnum(OrdenUsuario)
    - `page?`: `number` — IsInt, Min(1)
    - `limit?`: `number` — IsInt, Min(1), Max(LIMITE_MAXIMO)
    - `search?`: `string` — Recortar, IsString, MaxLength(255)
    - `sortDir?`: `'asc' | 'desc'` — IsIn(['asc', 'desc'])
- Responde: `{ data: ({ avatarUrl: null | string; id: number; nombre: string; correo: string; telefono: null | string; rol: 'SUPER_ADMIN' | 'ADMIN' | 'COORDINADOR_OPERACIONES' | 'OFICINA' | 'TIENDA' | 'TECNICO' | 'COBRADOR'; estado: 'ACTIVO' | 'INACTIVO' | 'ELIMINADO'; creadoEn: string; actualizadoEn: string; eliminadoEn: null | string })[]; meta: { total: number; page: number; limit: number; totalPages: number } }`

### GET /usuarios/opciones

- Acceso: cualquier sesión
- Query `OpcionesUsuarioQueryDto`:
    - `roles?`: `('SUPER_ADMIN' | 'ADMIN' | 'COORDINADOR_OPERACIONES' | 'OFICINA' | 'TIENDA' | 'TECNICO' | 'COBRADOR')[]` — ComoArreglo, IsEnum(RolUsuario)
- Responde: `({ id: number; nombre: string; rol: 'SUPER_ADMIN' | 'ADMIN' | 'COORDINADOR_OPERACIONES' | 'OFICINA' | 'TIENDA' | 'TECNICO' | 'COBRADOR' })[]`

### GET /usuarios/:usuarioId

- Acceso: Roles: ROLES_ADMINISTRACION
- Ruta `usuarioId`: `number`
- Responde: `{ portadaUrl: null | string; sesionesActivas: number; avatarUrl: null | string; id: number; nombre: string; correo: string; telefono: null | string; rol: 'SUPER_ADMIN' | 'ADMIN' | 'COORDINADOR_OPERACIONES' | 'OFICINA' | 'TIENDA' | 'TECNICO' | 'COBRADOR'; estado: 'ACTIVO' | 'INACTIVO' | 'ELIMINADO'; creadoEn: string; actualizadoEn: string; eliminadoEn: null | string }`

### POST /usuarios

- Acceso: Roles: ROLES_SUPER_ADMIN
- Body `CrearUsuarioDto`:
    - `nombre`: `string` — IsString, IsNotEmpty, MaxLength(160)
    - `correo`: `string` — Recortar, IsEmail, MaxLength(190)
    - `telefono?`: `null | string` — IsString, MaxLength(30)
    - `rol`: `'SUPER_ADMIN' | 'ADMIN' | 'COORDINADOR_OPERACIONES' | 'OFICINA' | 'TIENDA' | 'TECNICO' | 'COBRADOR'` — IsEnum(RolUsuario)
    - `contrasena`: `string` — IsString, MinLength(8), MaxLength(200)
- Responde: `{ id: number; nombre: string; correo: string; telefono: null | string; rol: 'SUPER_ADMIN' | 'ADMIN' | 'COORDINADOR_OPERACIONES' | 'OFICINA' | 'TIENDA' | 'TECNICO' | 'COBRADOR'; estado: 'ACTIVO' | 'INACTIVO' | 'ELIMINADO'; creadoEn: string; actualizadoEn: string; eliminadoEn: null | string }`

### PATCH /usuarios/:usuarioId

- Acceso: Roles: ROLES_SUPER_ADMIN
- Ruta `usuarioId`: `number`
- Body `ActualizarUsuarioDto`:
    - `nombre?`: `string` — IsString, MaxLength(160)
    - `correo?`: `string` — Recortar, IsEmail, MaxLength(190)
    - `telefono?`: `null | string` — IsString, MaxLength(30)
    - `rol?`: `'SUPER_ADMIN' | 'ADMIN' | 'COORDINADOR_OPERACIONES' | 'OFICINA' | 'TIENDA' | 'TECNICO' | 'COBRADOR'` — IsEnum(RolUsuario)
- Responde: `{ id: number; nombre: string; correo: string; telefono: null | string; rol: 'SUPER_ADMIN' | 'ADMIN' | 'COORDINADOR_OPERACIONES' | 'OFICINA' | 'TIENDA' | 'TECNICO' | 'COBRADOR'; estado: 'ACTIVO' | 'INACTIVO' | 'ELIMINADO'; creadoEn: string; actualizadoEn: string; eliminadoEn: null | string }`

### PATCH /usuarios/:usuarioId/contrasena

- Acceso: Roles: ROLES_SUPER_ADMIN · OperacionSensible
- Ruta `usuarioId`: `number`
- Body `CambiarContrasenaUsuarioDto`:
    - `contrasenaActual`: `string` — IsString, IsNotEmpty, MaxLength(512)
    - `contrasenaNueva`: `string` — IsString, MinLength(8), MaxLength(200)
- Responde: `{ sesionesCerradas: number }`

### POST /usuarios/:usuarioId/activar

- Acceso: Roles: ROLES_SUPER_ADMIN
- Código: HttpStatus.OK
- Ruta `usuarioId`: `number`
- Responde: `{ id: number; nombre: string; correo: string; telefono: null | string; rol: 'SUPER_ADMIN' | 'ADMIN' | 'COORDINADOR_OPERACIONES' | 'OFICINA' | 'TIENDA' | 'TECNICO' | 'COBRADOR'; estado: 'ACTIVO' | 'INACTIVO' | 'ELIMINADO'; creadoEn: string; actualizadoEn: string; eliminadoEn: null | string }`

### POST /usuarios/:usuarioId/desactivar

- Acceso: Roles: ROLES_SUPER_ADMIN
- Código: HttpStatus.OK
- Ruta `usuarioId`: `number`
- Responde: `{ id: number; nombre: string; correo: string; telefono: null | string; rol: 'SUPER_ADMIN' | 'ADMIN' | 'COORDINADOR_OPERACIONES' | 'OFICINA' | 'TIENDA' | 'TECNICO' | 'COBRADOR'; estado: 'ACTIVO' | 'INACTIVO' | 'ELIMINADO'; creadoEn: string; actualizadoEn: string; eliminadoEn: null | string }`

### DELETE /usuarios/:usuarioId

- Acceso: Roles: ROLES_SUPER_ADMIN
- Ruta `usuarioId`: `number`
- Responde: `{ id: number; nombre: string; correo: string; telefono: null | string; rol: 'SUPER_ADMIN' | 'ADMIN' | 'COORDINADOR_OPERACIONES' | 'OFICINA' | 'TIENDA' | 'TECNICO' | 'COBRADOR'; estado: 'ACTIVO' | 'INACTIVO' | 'ELIMINADO'; creadoEn: string; actualizadoEn: string; eliminadoEn: null | string }`

### POST /usuarios/:usuarioId/restaurar

- Acceso: Roles: ROLES_SUPER_ADMIN
- Código: HttpStatus.OK
- Ruta `usuarioId`: `number`
- Body `RestaurarUsuarioDto`:
    - `correo?`: `string` — Recortar, IsEmail, MaxLength(190)
- Responde: `{ id: number; nombre: string; correo: string; telefono: null | string; rol: 'SUPER_ADMIN' | 'ADMIN' | 'COORDINADOR_OPERACIONES' | 'OFICINA' | 'TIENDA' | 'TECNICO' | 'COBRADOR'; estado: 'ACTIVO' | 'INACTIVO' | 'ELIMINADO'; creadoEn: string; actualizadoEn: string; eliminadoEn: null | string }`
