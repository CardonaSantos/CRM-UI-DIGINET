# ruta-cobro

## `RutaCobroController`

Código: `src/modules/ruta-cobro/presentation/http/ruta-cobro.controller.ts`

### POST /ruta-cobro

- Acceso: Roles: ROLES_SIN_TECNICO
- Body `CrearRutaCobroDto`:
    - `nombre`: `string` — Recortar, IsString, IsNotEmpty, MaxLength(200)
    - `cobradorId?`: `null | number` — IsInt, Min(1)
    - `observaciones?`: `null | string` — IsString, MaxLength(2000)
    - `clienteIds`: `number[]` — IsArray, ArrayNotEmpty, IsInt, Min(1)
- Responde: `{ id: number; nombre: string; estado: 'ACTIVO' | 'ASIGNADA' | 'EN_CURSO' | 'CERRADO' | 'CANCELADO'; cobradorId: null | number; observaciones: null | string; creadoEn: string; actualizadoEn: string }`

### GET /ruta-cobro

- Acceso: cualquier sesión
- Query `ListarRutasCobroQueryDto`:
    - `estados?`: `('ACTIVO' | 'ASIGNADA' | 'EN_CURSO' | 'CERRADO' | 'CANCELADO')[]` — ComoArreglo, IsEnum(EstadoRutaCobro)
    - `cobradorId?`: `number` — IsInt, Min(1)
    - `sortBy?`: `'nombre' | 'creadoEn' | 'actualizadoEn'` — IsEnum(OrdenRutaCobro)
    - `page?`: `number` — IsInt, Min(1)
    - `limit?`: `number` — IsInt, Min(1), Max(LIMITE_MAXIMO)
    - `search?`: `string` — Recortar, IsString, MaxLength(255)
    - `sortDir?`: `'asc' | 'desc'` — IsIn(['asc', 'desc'])
- Responde: `{ data: ({ id: number; nombre: string; estado: 'ACTIVO' | 'ASIGNADA' | 'EN_CURSO' | 'CERRADO' | 'CANCELADO'; observaciones: null | string; cobrador: null | { id: number; nombre: string; rol: string; avatarUrl: null | string }; creadoEn: string; actualizadoEn: string; totales: { clientes: number; clientesCobrados: number; facturasPendientes: number; porCobrar: number; cobrado: number } })[]; meta: { total: number; page: number; limit: number; totalPages: number } }`

### GET /ruta-cobro/contadores

- Acceso: cualquier sesión
- Query `ContarRutasCobroQueryDto`:
    - `search?`: `string` — Recortar, IsString, MaxLength(255)
    - `cobradorId?`: `number` — IsInt, Min(1)
- Responde: `{ abiertas: number; cerradas: number; todas: number }`

### GET /ruta-cobro/rutas-cobros-asignadas

- Acceso: cualquier sesión
- Responde: `{ rutas: ({ id: number; nombre: string; estado: 'ACTIVO' | 'ASIGNADA' | 'EN_CURSO' | 'CERRADO' | 'CANCELADO'; observaciones: null | string; cobrador: null | { id: number; nombre: string; rol: string; avatarUrl: null | string }; creadoEn: string; actualizadoEn: string; totales: { clientes: number; clientesCobrados: number; facturasPendientes: number; porCobrar: number; cobrado: number } })[]; totales: { rutas: number; clientes: number } }`

### GET /ruta-cobro/get-one-ruta-cobro/:rutaId

- Acceso: cualquier sesión
- Ruta `rutaId`: `number`
- Responde: `{ clientes: ({ id: number; nombreCompleto: string; telefono: null | string; direccion: null | string; contactoReferencia: { nombre: null | string; telefono: null | string }; ubicacion: null | { latitud: number; longitud: number }; saldoPendiente: number; ultimoPago: null | string; cobradoEnRuta: number; imagenes: ({ id: number; url: string; titulo: null | string; descripcion: null | string })[]; facturas: ({ id: number; periodo: string; montoPago: number; saldoPendiente: number; estadoFacturaInternet: string; detalleFactura: null | string; creadoEn: string; fechaPagoEsperada: null | string })[] })[]; id: number; nombre: string; estado: 'ACTIVO' | 'ASIGNADA' | 'EN_CURSO' | 'CERRADO' | 'CANCELADO'; observaciones: null | string; cobrador: null | { id: number; nombre: string; rol: string; avatarUrl: null | string }; creadoEn: string; actualizadoEn: string; totales: { clientes: number; clientesCobrados: number; facturasPendientes: number; porCobrar: number; cobrado: number } }`

### GET /ruta-cobro/:rutaId

- Acceso: cualquier sesión
- Ruta `rutaId`: `number`
- Responde: `{ clientes: ({ id: number; nombreCompleto: string; telefono: null | string; direccion: null | string; estadoCliente: string; zonaFacturacion: null | { id: number; nombre: string }; ubicacion: null | { latitud: number; longitud: number }; saldoPendiente: number; facturasPendientes: number; cobradoEnRuta: number })[]; id: number; nombre: string; estado: 'ACTIVO' | 'ASIGNADA' | 'EN_CURSO' | 'CERRADO' | 'CANCELADO'; observaciones: null | string; cobrador: null | { id: number; nombre: string; rol: string; avatarUrl: null | string }; creadoEn: string; actualizadoEn: string; totales: { clientes: number; clientesCobrados: number; facturasPendientes: number; porCobrar: number; cobrado: number } }`

### GET /ruta-cobro/:rutaId/pagos

- Acceso: Roles: ROLES_SIN_TECNICO
- Ruta `rutaId`: `number`
- Query `ListarPagosRutaQueryDto`:
    - `desde?`: `string` — Matches(DIA), IsISO8601
    - `hasta?`: `string` — Matches(DIA), IsISO8601
- Responde: `{ pagos: ({ id: number; facturaId: number; periodo: string; cliente: { id: number; nombreCompleto: string }; montoPagado: number; metodoPago: string; numeroBoleta: null | string; fechaPago: string; cobrador: null | { id: number; nombre: string } })[]; resumen: { cantidad: number; total: number; porMetodo: { metodoPago: string; cantidad: number; total: number }[] } }`

### GET /ruta-cobro/:rutaId/excel

- Acceso: Roles: ROLES_SIN_TECNICO
- Ruta `rutaId`: `number`
- Responde: `StreamableFile`

### PATCH /ruta-cobro/:rutaId

- Acceso: Roles: ROLES_SIN_TECNICO
- Ruta `rutaId`: `number`
- Body `ActualizarRutaCobroDto`:
    - `estado?`: `'ACTIVO' | 'ASIGNADA' | 'EN_CURSO' | 'CERRADO' | 'CANCELADO'` — ValidateIf((_, valor) => valor !== undefined), IsEnum(EstadoRutaCobro)
    - `nombre?`: `string` — Recortar, IsString, IsNotEmpty, MaxLength(200)
    - `cobradorId?`: `null | number` — IsInt, Min(1)
    - `observaciones?`: `null | string` — IsString, MaxLength(2000)
    - `clienteIds?`: `number[]` — IsArray, ArrayNotEmpty, IsInt, Min(1)
- Responde: `{ id: number; nombre: string; estado: 'ACTIVO' | 'ASIGNADA' | 'EN_CURSO' | 'CERRADO' | 'CANCELADO'; cobradorId: null | number; observaciones: null | string; creadoEn: string; actualizadoEn: string }`

### PATCH /ruta-cobro/:rutaId/cerrar

- Acceso: Roles: ROLES_SIN_TECNICO
- Ruta `rutaId`: `number`
- Responde: `{ id: number; nombre: string; estado: 'ACTIVO' | 'ASIGNADA' | 'EN_CURSO' | 'CERRADO' | 'CANCELADO'; cobradorId: null | number; observaciones: null | string; creadoEn: string; actualizadoEn: string }`

### DELETE /ruta-cobro/:rutaId

- Acceso: Roles: ROLES_SIN_TECNICO
- Ruta `rutaId`: `number`
- Responde: `{ rutaId: number; eliminadoEn: string }`
