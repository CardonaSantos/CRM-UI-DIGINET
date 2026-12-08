# contrato-cliente

## `ContratoClienteController`

Código: `src/modules/contrato-cliente/presentation/http/contrato-cliente.controller.ts`

### POST /contrato-cliente

- Acceso: Roles: ROLES_OFICINA
- Body `CrearContratoClienteDto`:
    - `clienteId`: `number` — IsInt, Min(1)
    - `fechaInstalacionProgramada?`: `string` — Matches(FECHA)
    - `fechaPago?`: `string` — Matches(FECHA)
    - `costoInstalacion?`: `number` — IsNumber, Min(0)
    - `observaciones?`: `string` — IsString, MaxLength(2000)
- Responde: `{ id: number; clienteId: number; fechaInstalacionProgramada: null | string; fechaPago: null | string; costoInstalacion: null | number; observaciones: null | string; creadoEn: string }`

### GET /contrato-cliente/documento

- Acceso: Roles: ROLES_OFICINA
- Query `ObtenerDocumentoContratoQueryDto`:
    - `instalacionId`: `number` — IsInt, Min(1)
    - `plantillaId`: `number` — IsInt, Min(1)
- Responde: `{ empresa: { id: number; nombre: string; direccion: null | string; telefono: null | string; correo: null | string; pbx: null | string; sitioWeb: null | string }; instalacion: { id: number; clienteId: number; servicioInternetId: null | number; fechaProgramada: null | string; direccionInstalacion: null | string; referenciaUbicacion: null | string; costoInstalacion: number; costoMateriales: number; costoManoObra: number; costoOtros: number; observaciones: null | string; notasCostos: null | string; creadoEn: string; actualizadoEn: string }; cliente: { id: number; nombre: string; apellidos: null | string; nombreCompleto: string; dpi: null | string; telefono: null | string; direccion: null | string; direccionServicio: null | string; contactoReferenciaNombre: null | string; contactoReferenciaTelefono: null | string }; servicio: null | { id: number; nombre: string; velocidad: null | string; precio: number }; facturacion: { diaPagoMensual: number }; plantilla: { id: number; nombre: string }; documento: { numero: number; fechaEmision: string; contenido: string } }`

## `PlantillaContratoController`

Código: `src/modules/contrato-cliente/presentation/http/plantilla-contrato.controller.ts`

### GET /contrato-plantilla

- Acceso: Roles: ROLES_OFICINA
- Query `ListarPlantillasContratoQueryDto`:
    - `sortBy?`: `'nombre' | 'creadoEn' | 'actualizadoEn'` — IsEnum(OrdenPlantillaContrato)
    - `page?`: `number` — IsInt, Min(1)
    - `limit?`: `number` — IsInt, Min(1), Max(LIMITE_MAXIMO)
    - `search?`: `string` — Recortar, IsString, MaxLength(255)
    - `sortDir?`: `'asc' | 'desc'` — IsIn(['asc', 'desc'])
- Responde: `{ data: { id: number; nombre: string; creadoEn: string; actualizadaEn: string }[]; meta: { total: number; page: number; limit: number; totalPages: number } }`

### GET /contrato-plantilla/:plantillaId

- Acceso: Roles: ROLES_OFICINA
- Ruta `plantillaId`: `number`
- Responde: `{ body: string; id: number; nombre: string; creadoEn: string; actualizadaEn: string }`

### POST /contrato-plantilla

- Acceso: Roles: ROLES_ADMINISTRACION
- Body `CrearPlantillaContratoDto`:
    - `nombre`: `string` — IsString, Matches(/\S/), MaxLength(150)
    - `body`: `string` — IsString, Matches(/\S/), MaxLength(100_000)
- Responde: `{ body: string; id: number; nombre: string; creadoEn: string; actualizadaEn: string }`

### PATCH /contrato-plantilla/:plantillaId

- Acceso: Roles: ROLES_ADMINISTRACION
- Ruta `plantillaId`: `number`
- Body `EditarPlantillaContratoDto`:
    - `nombre?`: `string` — IsString, Matches(/\S/), MaxLength(150)
    - `body?`: `string` — IsString, Matches(/\S/), MaxLength(100_000)
- Responde: `{ body: string; id: number; nombre: string; creadoEn: string; actualizadaEn: string }`

### DELETE /contrato-plantilla/:plantillaId

- Acceso: Roles: ROLES_ADMINISTRACION
- Ruta `plantillaId`: `number`
- Responde: `{ plantillaId: number }`
