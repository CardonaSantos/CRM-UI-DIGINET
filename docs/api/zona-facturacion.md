# zona-facturacion

## `ZonaFacturacionController`

Código: `src/modules/zona-facturacion/presentation/http/zona-facturacion.controller.ts`

### POST /facturacion-zona

- Acceso: cualquier sesión
- Body `CrearZonaFacturacionDto`:
    - `nombre`: `string` — Recortar, IsString, IsNotEmpty, MaxLength(150)
    - `diaGeneracionFactura`: `number` — IsInt, Min(1), Max(31)
    - `diaPago`: `number` — IsInt, Min(1), Max(31)
    - `diaRecordatorio`: `number` — IsInt, Min(1), Max(31)
    - `diaSegundoRecordatorio`: `number` — IsInt, Min(1), Max(31)
    - `enviarRecordatorio`: `boolean` — IsBoolean
    - `enviarRecordatorioGeneracion`: `boolean` — IsBoolean
    - `enviarAvisoPago`: `boolean` — IsBoolean
    - `enviarRecordatorio1`: `boolean` — IsBoolean
    - `enviarRecordatorio2`: `boolean` — IsBoolean
- Responde: `{ id: number; nombre: string; diaGeneracionFactura: number; diaPago: number; diaRecordatorio: null | number; diaSegundoRecordatorio: null | number; enviarRecordatorio: boolean; enviarRecordatorioGeneracion: boolean; enviarAvisoPago: boolean; enviarRecordatorio1: boolean; enviarRecordatorio2: boolean; creadoEn: string; actualizadoEn: string; corte: { modo: 'DESACTIVADO' | 'SOLO_LISTA' | 'CON_APROBACION' | 'AUTOMATICO'; facturasVencidas: null | number; diasGracia: null | number; maxReintentos: number; configuradoEn: null | string; configuradoPorId: null | number; modoDesde: null | string } }`

### GET /facturacion-zona

- Acceso: cualquier sesión
- Query `ListarZonasFacturacionQueryDto`:
    - `sortBy?`: `'nombre' | 'diaGeneracionFactura' | 'diaPago' | 'creadoEn'` — IsEnum(OrdenZonaFacturacion)
    - `page?`: `number` — IsInt, Min(1)
    - `limit?`: `number` — IsInt, Min(1), Max(LIMITE_MAXIMO)
    - `search?`: `string` — Recortar, IsString, MaxLength(255)
    - `sortDir?`: `'asc' | 'desc'` — IsIn(['asc', 'desc'])
- Responde: `{ data: ({ clientesCount: number; facturasCount: number; id: number; nombre: string; diaGeneracionFactura: number; diaPago: number; diaRecordatorio: null | number; diaSegundoRecordatorio: null | number; enviarRecordatorio: boolean; enviarRecordatorioGeneracion: boolean; enviarAvisoPago: boolean; enviarRecordatorio1: boolean; enviarRecordatorio2: boolean; creadoEn: string; actualizadoEn: string; corte: { modo: 'DESACTIVADO' | 'SOLO_LISTA' | 'CON_APROBACION' | 'AUTOMATICO'; facturasVencidas: null | number; diasGracia: null | number; maxReintentos: number; configuradoEn: null | string; configuradoPorId: null | number; modoDesde: null | string } })[]; meta: { total: number; page: number; limit: number; totalPages: number } }`

### GET /facturacion-zona/opciones-filtro

- Acceso: cualquier sesión
- Responde: `{ id: number; nombre: string; clientesCount: number; facturasCount: number }[]`

### GET /facturacion-zona/:zonaId

- Acceso: cualquier sesión
- Ruta `zonaId`: `number`
- Responde: `{ clientesCount: number; facturasCount: number; id: number; nombre: string; diaGeneracionFactura: number; diaPago: number; diaRecordatorio: null | number; diaSegundoRecordatorio: null | number; enviarRecordatorio: boolean; enviarRecordatorioGeneracion: boolean; enviarAvisoPago: boolean; enviarRecordatorio1: boolean; enviarRecordatorio2: boolean; creadoEn: string; actualizadoEn: string; corte: { modo: 'DESACTIVADO' | 'SOLO_LISTA' | 'CON_APROBACION' | 'AUTOMATICO'; facturasVencidas: null | number; diasGracia: null | number; maxReintentos: number; configuradoEn: null | string; configuradoPorId: null | number; modoDesde: null | string } }`

### PATCH /facturacion-zona/:zonaId

- Acceso: cualquier sesión
- Ruta `zonaId`: `number`
- Body `ActualizarZonaFacturacionDto`:
    - `nombre?`: `string` — Recortar, IsString, IsNotEmpty, MaxLength(150)
    - `diaGeneracionFactura?`: `number` — IsInt, Min(1), Max(31)
    - `diaPago?`: `number` — IsInt, Min(1), Max(31)
    - `diaRecordatorio?`: `number` — IsInt, Min(1), Max(31)
    - `diaSegundoRecordatorio?`: `number` — IsInt, Min(1), Max(31)
    - `enviarRecordatorio?`: `boolean` — IsBoolean
    - `enviarRecordatorioGeneracion?`: `boolean` — IsBoolean
    - `enviarAvisoPago?`: `boolean` — IsBoolean
    - `enviarRecordatorio1?`: `boolean` — IsBoolean
    - `enviarRecordatorio2?`: `boolean` — IsBoolean
- Responde: `{ id: number; nombre: string; diaGeneracionFactura: number; diaPago: number; diaRecordatorio: null | number; diaSegundoRecordatorio: null | number; enviarRecordatorio: boolean; enviarRecordatorioGeneracion: boolean; enviarAvisoPago: boolean; enviarRecordatorio1: boolean; enviarRecordatorio2: boolean; creadoEn: string; actualizadoEn: string; corte: { modo: 'DESACTIVADO' | 'SOLO_LISTA' | 'CON_APROBACION' | 'AUTOMATICO'; facturasVencidas: null | number; diasGracia: null | number; maxReintentos: number; configuradoEn: null | string; configuradoPorId: null | number; modoDesde: null | string } }`

### PATCH /facturacion-zona/:zonaId/corte

- Acceso: Roles: ROLES_ADMINISTRACION · OperacionSensible
- Ruta `zonaId`: `number`
- Body `ConfigurarCorteZonaFacturacionDto`:
    - `modo?`: `'DESACTIVADO' | 'SOLO_LISTA' | 'CON_APROBACION' | 'AUTOMATICO'` — ValidateIf((dto: ConfigurarCorteZonaFacturacionDto) => dto.modo !== undefined), IsEnum(ModoCorteZona)
    - `facturasVencidas?`: `null | number` — IsInt, Min(1), Max(12)
    - `diasGracia?`: `null | number` — IsInt, Min(0), Max(30)
    - `maxReintentos?`: `number` — ValidateIf((dto: ConfigurarCorteZonaFacturacionDto) => dto.maxReintentos !== undefined), IsInt, Min(1), Max(10)
    - `contrasenaActual`: `string` — IsString, IsNotEmpty
- Responde: `{ id: number; nombre: string; diaGeneracionFactura: number; diaPago: number; diaRecordatorio: null | number; diaSegundoRecordatorio: null | number; enviarRecordatorio: boolean; enviarRecordatorioGeneracion: boolean; enviarAvisoPago: boolean; enviarRecordatorio1: boolean; enviarRecordatorio2: boolean; creadoEn: string; actualizadoEn: string; corte: { modo: 'DESACTIVADO' | 'SOLO_LISTA' | 'CON_APROBACION' | 'AUTOMATICO'; facturasVencidas: null | number; diasGracia: null | number; maxReintentos: number; configuradoEn: null | string; configuradoPorId: null | number; modoDesde: null | string } }`

### DELETE /facturacion-zona/:zonaId

- Acceso: cualquier sesión
- Ruta `zonaId`: `number`
- Responde: `{ zonaId: number; eliminadoEn: string }`
