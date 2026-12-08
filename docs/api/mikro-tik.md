# mikro-tik

## `MikroTikController`

Código: `src/mikro-tik/presentation/mikro-tik.controller.ts`

### POST /mikro-tik

- Acceso: Roles: ROLES_PPPOE
- Body `CreateMikroTikDto`:
    - `empresaId`: `number` — IsInt, Min(1)
    - `nombre`: `string` — IsString, IsNotEmpty, MaxLength(160)
    - `password`: `string` — IsString, IsNotEmpty
    - `host`: `string` — IsString, IsNotEmpty, MaxLength(255)
    - `sshPort?`: `number` — IsInt, Min(1), Max(65_535)
    - `usuario`: `string` — IsString, IsNotEmpty, MaxLength(160)
    - `descripcion?`: `null | string` — IsString, MaxLength(2_000)
    - `activo?`: `boolean` — IsBoolean
    - `oltId?`: `null | number` — IsInt, Min(1)
- Responde: `{ id: number; empresaId: number; nombre: string; host: string; sshPort: number; usuario: string; descripcion: null | string; activo: boolean; oltId: null | number; tieneCredencialSsh: boolean; creadoEn: ISO; actualizadoEn: ISO }`

### GET /mikro-tik

- Acceso: cualquier sesión
- Responde: `({ id: number; empresaId: number; nombre: string; host: string; sshPort: number; usuario: string; descripcion: null | string; activo: boolean; oltId: null | number; tieneCredencialSsh: boolean; creadoEn: ISO; actualizadoEn: ISO })[]`

### GET /mikro-tik/:id

- Acceso: cualquier sesión
- Ruta `id`: `number`
- Responde: `{ id: number; empresaId: number; nombre: string; host: string; sshPort: number; usuario: string; descripcion: null | string; activo: boolean; oltId: null | number; tieneCredencialSsh: boolean; creadoEn: ISO; actualizadoEn: ISO }`

### PATCH /mikro-tik/:id

- Acceso: Roles: ROLES_PPPOE · OperacionSensible
- Ruta `id`: `number`
- Body `UpdateMikroTikDto`:
    - `nombre?`: `string` — IsString, IsNotEmpty, MaxLength(160)
    - `password?`: `string` — IsString, IsNotEmpty
    - `host?`: `string` — IsString, IsNotEmpty, MaxLength(255)
    - `sshPort?`: `number` — IsInt, Min(1), Max(65_535)
    - `usuario?`: `string` — IsString, IsNotEmpty, MaxLength(160)
    - `descripcion?`: `null | string` — IsString, MaxLength(2_000)
    - `activo?`: `boolean` — IsBoolean
    - `oltId?`: `null | number` — IsInt, Min(1)
    - `contrasenaActual?`: `string` — IsString, MaxLength(512)
- Responde: `{ id: number; empresaId: number; nombre: string; host: string; sshPort: number; usuario: string; descripcion: null | string; activo: boolean; oltId: null | number; tieneCredencialSsh: boolean; creadoEn: ISO; actualizadoEn: ISO }`

### PATCH /mikro-tik/:id/desactivar

- Acceso: Roles: ROLES_PPPOE
- Ruta `id`: `number`
- Responde: `{ id: number; activo: boolean; nombre: string }`

### PATCH /mikro-tik/:id/reactivar

- Acceso: Roles: ROLES_PPPOE
- Ruta `id`: `number`
- Responde: `{ id: number; activo: boolean; nombre: string }`

### DELETE /mikro-tik/:id

- Acceso: Roles: ROLES_PPPOE
- Ruta `id`: `number`
- Responde: `{ id: number; eliminado: boolean }`
