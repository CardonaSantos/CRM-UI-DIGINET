# pppoe-perfil-homologacion

## `PerfilHomologacionController`

Código: `src/modules/pppoe-perfil-homologacion/presentation/http/perfil-homologacion.controller.ts`

### POST /ppoe-perfil-homologacion

- Acceso: Roles: ROLES_PPPOE
- Body `CrearPerfilHomologacionDto`:
    - `mikrotikRouterId`: `number` — IsInt, Min(1)
    - `servicioInternetId`: `number` — IsInt, Min(1)
    - `codigoPerfil`: `string` — IsString, IsNotEmpty, MaxLength(100)
    - `empresaId?`: `number` — IsInt, Min(1)
    - `creadoPorId?`: `number` — IsInt, Min(1)
- Responde: `{ id: number; empresaId: number; mikrotikRouterId: number; servicioInternetId: number; codigoPerfil: string; activo: boolean; creadoPorId: null | number; actualizadoPorId: null | number; creadoEn: string; actualizadoEn: string }`

### GET /ppoe-perfil-homologacion

- Acceso: Roles: ROLES_PPPOE
- Query `ListarPerfilesHomologacionQueryDto`:
    - `page?`: `number` — IsInt, Min(1)
    - `limit?`: `number` — IsInt, Min(1), Max(LIMITE_MAXIMO)
    - `search?`: `string` — Recortar, IsString, MaxLength(100)
    - `activo?`: `boolean` — ComoBooleano, IsBoolean
    - `mikrotikRouterId?`: `number` — IsInt, Min(1)
    - `servicioInternetId?`: `number` — IsInt, Min(1)
- Responde: `{ data: ({ id: number; empresaId: number; mikrotikRouterId: number; servicioInternetId: number; codigoPerfil: string; activo: boolean; mikrotikRouter: { id: number; nombre: string; host: string; sshPort: number; descripcion: null | string; activo: boolean }; servicioInternet: { id: number; nombre: string; velocidad: null | string; precio: number; estado: string }; creadoPorId: null | number; creadoPor: null | { id: number; nombre: string; rol: string; activo: boolean }; actualizadoPorId: null | number; actualizadoPor: null | { id: number; nombre: string; rol: string; activo: boolean }; conteos: { cuentas: number; auditorias: number }; creadoEn: string; actualizadoEn: string })[]; meta: { total: number; page: number; limit: number; totalPages: number } }`

### GET /ppoe-perfil-homologacion/select

- Acceso: Roles: ROLES_OFICINA
- Query `ListarPerfilesHomologacionSeleccionablesQueryDto`:
    - `search?`: `string` — Recortar, IsString, MaxLength(100)
- Responde: `({ id: number; codigoPerfil: string; mikrotikRouterId: number; servicioInternetId: number; mikrotikRouter: { id: number; nombre: string }; servicioInternet: { id: number; nombre: string; velocidad: null | string; precio: number } })[]`

### GET /ppoe-perfil-homologacion/:id

- Acceso: Roles: ROLES_PPPOE
- Ruta `id`: `number`
- Responde: `{ id: number; empresaId: number; mikrotikRouterId: number; servicioInternetId: number; codigoPerfil: string; activo: boolean; creadoPorId: null | number; actualizadoPorId: null | number; creadoEn: string; actualizadoEn: string }`

### PATCH /ppoe-perfil-homologacion/:id/codigo-perfil

- Acceso: Roles: ROLES_PPPOE
- Ruta `id`: `number`
- Body `ActualizarCodigoPerfilHomologacionDto`:
    - `codigoPerfil`: `string` — IsString, IsNotEmpty, MaxLength(100)
    - `actualizadoPorId?`: `number` — IsInt, Min(1)
- Responde: `{ id: number; empresaId: number; mikrotikRouterId: number; servicioInternetId: number; codigoPerfil: string; activo: boolean; creadoPorId: null | number; actualizadoPorId: null | number; creadoEn: string; actualizadoEn: string }`

### PATCH /ppoe-perfil-homologacion/:id/activar

- Acceso: Roles: ROLES_PPPOE
- Ruta `id`: `number`
- Responde: `{ id: number; empresaId: number; mikrotikRouterId: number; servicioInternetId: number; codigoPerfil: string; activo: boolean; creadoPorId: null | number; actualizadoPorId: null | number; creadoEn: string; actualizadoEn: string }`

### PATCH /ppoe-perfil-homologacion/:id/desactivar

- Acceso: Roles: ROLES_PPPOE
- Ruta `id`: `number`
- Responde: `{ id: number; empresaId: number; mikrotikRouterId: number; servicioInternetId: number; codigoPerfil: string; activo: boolean; creadoPorId: null | number; actualizadoPorId: null | number; creadoEn: string; actualizadoEn: string }`
