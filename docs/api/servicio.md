# servicio

## `PlanInternetController`

Código: `src/modules/servicio/presentation/http/plan-internet.controller.ts`

### POST /servicio-internet

- Acceso: cualquier sesión
- Body `CrearPlanInternetDto`:
    - `nombre`: `string` — Recortar, IsString, IsNotEmpty, MaxLength(100)
    - `velocidad?`: `string` — Recortar, IsString, MaxLength(100)
    - `precio`: `number` — IsNumber, Min(0)
- Responde: `{ id: number; nombre: string; velocidad: null | string; precio: number; estado: 'ACTIVO' | 'INACTIVO'; creadoEn: string; actualizadoEn: string }`

### GET /servicio-internet

- Acceso: cualquier sesión
- Query `ListarPlanesInternetQueryDto`:
    - `estados?`: `('ACTIVO' | 'INACTIVO')[]` — ComoArreglo, IsEnum(EstadoServicio)
    - `sortBy?`: `'nombre' | 'precio' | 'creadoEn'` — IsEnum(OrdenPlanInternet)
    - `page?`: `number` — IsInt, Min(1)
    - `limit?`: `number` — IsInt, Min(1), Max(LIMITE_MAXIMO)
    - `search?`: `string` — Recortar, IsString, MaxLength(255)
    - `sortDir?`: `'asc' | 'desc'` — IsIn(['asc', 'desc'])
- Responde: `{ data: ({ clientes: number; eliminable: boolean; id: number; nombre: string; velocidad: null | string; precio: number; estado: 'ACTIVO' | 'INACTIVO'; creadoEn: string; actualizadoEn: string })[]; meta: { total: number; page: number; limit: number; totalPages: number } }`

### GET /servicio-internet/opciones-filtro

- Acceso: cualquier sesión
- Responde: `({ id: number; nombre: string; velocidad: null | string; precio: number; estado: 'ACTIVO' | 'INACTIVO' })[]`

### GET /servicio-internet/:planId

- Acceso: cualquier sesión
- Ruta `planId`: `number`
- Responde: `{ clientesFacturables: number; uso: { clientesEliminados: number; accesos: number; instalaciones: number; desinstalaciones: number; homologaciones: number }; clientes: number; eliminable: boolean; id: number; nombre: string; velocidad: null | string; precio: number; estado: 'ACTIVO' | 'INACTIVO'; creadoEn: string; actualizadoEn: string }`

### PATCH /servicio-internet/:planId

- Acceso: cualquier sesión
- Ruta `planId`: `number`
- Body `ActualizarPlanInternetDto`:
    - `nombre?`: `string` — ValidateIf((_, valor) => valor !== undefined), Recortar, IsString, IsNotEmpty, MaxLength(100)
    - `velocidad?`: `null | string` — IsString, MaxLength(100)
    - `estado?`: `'ACTIVO' | 'INACTIVO'` — ValidateIf((_, valor) => valor !== undefined), IsEnum(EstadoServicio)
- Responde: `{ id: number; nombre: string; velocidad: null | string; precio: number; estado: 'ACTIVO' | 'INACTIVO'; creadoEn: string; actualizadoEn: string }`

### PATCH /servicio-internet/:planId/precio

- Acceso: OperacionSensible
- Ruta `planId`: `number`
- Body `CambiarPrecioPlanInternetDto`:
    - `precio`: `number` — IsNumber, Min(0)
    - `contrasenaActual`: `string` — IsString, IsNotEmpty, MaxLength(255)
- Responde: `{ planId: number; precioAnterior: number; precioNuevo: number; clientesAfectados: number; clientesFacturables: number }`

### DELETE /servicio-internet/:planId

- Acceso: cualquier sesión
- Ruta `planId`: `number`
- Responde: `{ planId: number; eliminadoEn: string }`

## `ServicioAdicionalController`

Código: `src/modules/servicio/presentation/http/servicio-adicional.controller.ts`

### POST /servicio

- Acceso: cualquier sesión
- Body `CrearServicioAdicionalDto`:
    - `nombre`: `string` — Recortar, IsString, IsNotEmpty, MaxLength(100)
    - `descripcion?`: `string` — IsString, MaxLength(500)
    - `precio`: `number` — IsNumber, Min(0)
    - `tipoServicioId?`: `number` — IsInt, Min(1)
- Responde: `{ id: number; nombre: string; descripcion: null | string; precio: number; estado: 'ACTIVO' | 'INACTIVO'; tipoServicioId: null | number; creadoEn: string; actualizadoEn: string }`

### GET /servicio

- Acceso: cualquier sesión
- Query `ListarServiciosAdicionalesQueryDto`:
    - `estados?`: `('ACTIVO' | 'INACTIVO')[]` — ComoArreglo, IsEnum(EstadoServicio)
    - `tipoServicioId?`: `number` — IsInt, Min(1)
    - `sortBy?`: `'nombre' | 'precio' | 'creadoEn'` — IsEnum(OrdenServicioAdicional)
    - `page?`: `number` — IsInt, Min(1)
    - `limit?`: `number` — IsInt, Min(1), Max(LIMITE_MAXIMO)
    - `search?`: `string` — Recortar, IsString, MaxLength(255)
    - `sortDir?`: `'asc' | 'desc'` — IsIn(['asc', 'desc'])
- Responde: `{ data: ({ id: number; nombre: string; descripcion: null | string; precio: number; estado: 'ACTIVO' | 'INACTIVO'; tipo: null | { id: number; nombre: string }; creadoEn: string; actualizadoEn: string; clientes: number; eliminable: boolean })[]; meta: { total: number; page: number; limit: number; totalPages: number } }`

### GET /servicio/opciones-filtro

- Acceso: cualquier sesión
- Responde: `({ id: number; nombre: string; precio: number; estado: 'ACTIVO' | 'INACTIVO' })[]`

### GET /servicio/:servicioId

- Acceso: cualquier sesión
- Ruta `servicioId`: `number`
- Responde: `{ id: number; nombre: string; descripcion: null | string; precio: number; estado: 'ACTIVO' | 'INACTIVO'; tipo: null | { id: number; nombre: string }; creadoEn: string; actualizadoEn: string; clientes: number; eliminable: boolean }`

### PATCH /servicio/:servicioId

- Acceso: cualquier sesión
- Ruta `servicioId`: `number`
- Body `ActualizarServicioAdicionalDto`:
    - `nombre?`: `string` — ValidateIf((_, valor) => valor !== undefined), Recortar, IsString, IsNotEmpty, MaxLength(100)
    - `descripcion?`: `null | string` — IsString, MaxLength(500)
    - `precio?`: `number` — ValidateIf((_, valor) => valor !== undefined), IsNumber, Min(0)
    - `estado?`: `'ACTIVO' | 'INACTIVO'` — ValidateIf((_, valor) => valor !== undefined), IsEnum(EstadoServicio)
    - `tipoServicioId?`: `null | number` — IsInt, Min(1)
- Responde: `{ id: number; nombre: string; descripcion: null | string; precio: number; estado: 'ACTIVO' | 'INACTIVO'; tipoServicioId: null | number; creadoEn: string; actualizadoEn: string }`

### DELETE /servicio/:servicioId

- Acceso: cualquier sesión
- Ruta `servicioId`: `number`
- Responde: `{ servicioId: number; eliminadoEn: string }`

## `TipoServicioController`

Código: `src/modules/servicio/presentation/http/tipo-servicio.controller.ts`

### POST /tipo-servicio

- Acceso: cualquier sesión
- Body `CrearTipoServicioDto`:
    - `nombre`: `string` — Recortar, IsString, IsNotEmpty, MaxLength(100)
    - `descripcion?`: `string` — IsString, MaxLength(500)
- Responde: `{ id: number; nombre: string; descripcion: null | string; estado: 'ACTIVO' | 'INACTIVO'; creadoEn: string; actualizadoEn: string }`

### GET /tipo-servicio

- Acceso: cualquier sesión
- Responde: `({ id: number; nombre: string; descripcion: null | string; estado: 'ACTIVO' | 'INACTIVO'; creadoEn: string; actualizadoEn: string })[]`
