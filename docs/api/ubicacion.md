# ubicacion

## `DivisionTerritorialController`

Código: `src/modules/ubicacion/presentation/http/division-territorial.controller.ts`

### GET /ubicacion/departamentos

- Acceso: cualquier sesión
- Responde: `{ id: number; nombre: string }[]`

### GET /ubicacion/municipios

- Acceso: cualquier sesión
- Query `ListarMunicipiosQueryDto`:
    - `departamentoId?`: `number` — IsInt, Min(1)
- Responde: `{ id: number; nombre: string; departamentoId: number }[]`

## `SectorController`

Código: `src/modules/ubicacion/presentation/http/sector.controller.ts`

### POST /sector

- Acceso: cualquier sesión
- Body `CrearSectorDto`:
    - `nombre`: `string` — Recortar, IsString, IsNotEmpty, MaxLength(100)
    - `descripcion?`: `null | string` — IsString, MaxLength(500)
    - `municipioId`: `number` — IsInt, Min(1)
- Responde: `{ id: number; nombre: string; descripcion: null | string; municipioId: number; creadoEn: string; actualizadoEn: string }`

### GET /sector

- Acceso: cualquier sesión
- Query `ListarSectoresQueryDto`:
    - `departamentoId?`: `number` — IsInt, Min(1)
    - `municipioId?`: `number` — IsInt, Min(1)
    - `sortBy?`: `'nombre' | 'creadoEn'` — IsEnum(OrdenSector)
    - `page?`: `number` — IsInt, Min(1)
    - `limit?`: `number` — IsInt, Min(1), Max(LIMITE_MAXIMO)
    - `search?`: `string` — Recortar, IsString, MaxLength(255)
    - `sortDir?`: `'asc' | 'desc'` — IsIn(['asc', 'desc'])
- Responde: `{ data: ({ id: number; nombre: string; descripcion: null | string; municipio: { id: number; nombre: string }; departamento: { id: number; nombre: string }; creadoEn: string; actualizadoEn: string; clientes: number; eliminable: boolean })[]; meta: { total: number; page: number; limit: number; totalPages: number } }`

### GET /sector/opciones-filtro

- Acceso: cualquier sesión
- Query `ListarOpcionesSectorQueryDto`:
    - `municipioId?`: `number` — IsInt, Min(1)
- Responde: `{ id: number; nombre: string; municipioId: number; clientes: number }[]`

### GET /sector/:sectorId

- Acceso: cualquier sesión
- Ruta `sectorId`: `number`
- Responde: `{ id: number; nombre: string; descripcion: null | string; municipio: { id: number; nombre: string }; departamento: { id: number; nombre: string }; creadoEn: string; actualizadoEn: string; clientes: number; eliminable: boolean }`

### PATCH /sector/:sectorId

- Acceso: cualquier sesión
- Ruta `sectorId`: `number`
- Body `ActualizarSectorDto`:
    - `nombre?`: `string` — ValidateIf((_, valor) => valor !== undefined), Recortar, IsString, IsNotEmpty, MaxLength(100)
    - `descripcion?`: `null | string` — IsString, MaxLength(500)
    - `municipioId?`: `number` — ValidateIf((_, valor) => valor !== undefined), IsInt, Min(1)
- Responde: `{ id: number; nombre: string; descripcion: null | string; municipioId: number; creadoEn: string; actualizadoEn: string }`

### DELETE /sector/:sectorId

- Acceso: cualquier sesión
- Ruta `sectorId`: `number`
- Responde: `{ sectorId: number; eliminadoEn: string }`
