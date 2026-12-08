# credito

## `CreditoCronController`

Código: `src/credito/credito-cron/presentation/credito-cron.controller.ts`

## `CuotasPagoController`

Código: `src/credito/cuotas-pago/presentation/cuotas-pago.controller.ts`

### POST /cuotas-pago/create-pago

- Acceso: RETIRADO (410): no usar
- Responde: `void`

### POST /cuotas-pago/delete-pago

- Acceso: RETIRADO (410): no usar
- Responde: `void`

### POST /cuotas-pago/pay-mora-cuota

- Acceso: RETIRADO (410): no usar
- Responde: `void`

## `CreditoController`

Código: `src/credito/presentation/credito.controller.ts`

### DELETE /credito/delete-all

- Acceso: RETIRADO (410): no usar
- Responde: `void`

## `CreditoCuotasController`

Código: `src/credito/presentation/credito.controller.ts`

### POST /credito-cuotas

- Acceso: RETIRADO (410): no usar
- Responde: `void`

## `CreditoClienteExpedienteController`

Código: `src/credito/presentation/credito.controller.ts`

### POST /credito-cliente-expediente/:clienteId/archivos

- Acceso: RETIRADO (410): no usar
- Responde: `void`

### GET /credito-cliente-expediente

- Acceso: RETIRADO (410): no usar
- Responde: `void`

### GET /credito-cliente-expediente/:creditoId/expediente

- Acceso: RETIRADO (410): no usar
- Responde: `void`

### DELETE /credito-cliente-expediente/delete-all-archivo

- Acceso: RETIRADO (410): no usar
- Responde: `void`

### DELETE /credito-cliente-expediente/:id

- Acceso: RETIRADO (410): no usar
- Responde: `void`

## `ContratoRetiradoController`

Código: `src/credito/presentation/credito.controller.ts`

### POST /contrato

- Acceso: RETIRADO (410): no usar
- Responde: `void`

### POST /contrato/:id

- Acceso: RETIRADO (410): no usar
- Responde: `void`

### GET /contrato

- Acceso: RETIRADO (410): no usar
- Responde: `void`

### DELETE /contrato/delete/all

- Acceso: RETIRADO (410): no usar
- Responde: `void`

### DELETE /contrato/delete/:id

- Acceso: RETIRADO (410): no usar
- Responde: `void`

## `PlantillaLegalRetiradaController`

Código: `src/credito/presentation/credito.controller.ts`

### GET /plantillas-legales/:creditoId/:plantillaId

- Acceso: RETIRADO (410): no usar
- Responde: `void`

## `ContratoCreditoController`

Código: `src/modules/credito/presentation/http/contrato-credito.controller.ts`

### GET /credito/:id/documento

- Acceso: Roles: ROLES_CREDITO
- Ruta `id`: `number`
- Query `GenerarDocumentoQueryDto`:
    - `plantillaId`: `number` — IsInt, Min(1)
- Responde: `{ plantilla: { id: number; tipo: string; nombre: string; version: string }; creditoId: number; texto: string; sinResolver: string[] }`

### GET /credito/:id/contrato

- Acceso: Roles: ROLES_CREDITO
- Ruta `id`: `number`
- Responde: `{ contrato: null | { id: number; creditoId: number; contenido: string; version: string; firmadoEn: null | string; creadoEn: string; actualizadoEn: string } }`

### POST /credito/:id/contrato

- Acceso: Roles: ROLES_OFICINA
- Ruta `id`: `number`
- Body `CrearContratoDto`:
    - `plantillaId`: `number` — IsInt, Min(1)
- Responde: `{ id: number; creditoId: number; contenido: string; version: string; firmadoEn: null | string; creadoEn: string; actualizadoEn: string }`

### DELETE /credito/:id/contrato

- Acceso: Roles: ROLES_OFICINA
- Código: HttpStatus.NO_CONTENT
- Ruta `id`: `number`
- Responde: `void`

## `PlantillaLegalController`

Código: `src/modules/credito/presentation/http/plantilla-legal.controller.ts`

### GET /plantillas-legales

- Acceso: Roles: ROLES_CREDITO
- Query `ListarPlantillasLegalesQueryDto`:
    - `tipo?`: `'CONTRATO' | 'PAGARE'` — IsEnum(TipoPlantillaLegal)
    - `activa?`: `boolean` — transforma, IsBoolean
    - `page?`: `number` — IsInt, Min(1)
    - `limit?`: `number` — IsInt, Min(1), Max(LIMITE_MAXIMO)
    - `search?`: `string` — Recortar, IsString, MaxLength(255)
    - `sortDir?`: `'asc' | 'desc'` — IsIn(['asc', 'desc'])
- Responde: `{ data: { id: number; tipo: string; nombre: string; version: string; activa: boolean; creadoEn: string; actualizadoEn: string }[]; meta: { total: number; page: number; limit: number; totalPages: number } }`

### GET /plantillas-legales/variables

- Acceso: Roles: ROLES_CREDITO
- Responde: `{ clave: string; descripcion: string }[]`

### GET /plantillas-legales/:id

- Acceso: Roles: ROLES_CREDITO
- Ruta `id`: `number`
- Responde: `{ contenido: string; id: number; tipo: string; nombre: string; version: string; activa: boolean; creadoEn: string; actualizadoEn: string }`

### POST /plantillas-legales

- Acceso: Roles: ROLES_ADMINISTRACION
- Body `CrearPlantillaLegalDto`:
    - `tipo`: `'CONTRATO' | 'PAGARE'` — IsEnum(TipoPlantillaLegal)
    - `nombre`: `string` — Recortar, IsString, IsNotEmpty, MaxLength(150)
    - `contenido`: `string` — IsString, IsNotEmpty, MaxLength(LIMITE_CONTENIDO)
    - `version`: `string` — Recortar, IsString, IsNotEmpty, MaxLength(50)
- Responde: `{ contenido: string; id: number; tipo: string; nombre: string; version: string; activa: boolean; creadoEn: string; actualizadoEn: string }`

### PATCH /plantillas-legales/:id

- Acceso: Roles: ROLES_ADMINISTRACION
- Ruta `id`: `number`
- Body `ActualizarPlantillaLegalDto`:
    - `nombre?`: `string` — Recortar, IsString, IsNotEmpty, MaxLength(150)
    - `contenido?`: `string` — IsString, IsNotEmpty, MaxLength(LIMITE_CONTENIDO)
    - `version?`: `string` — Recortar, IsString, IsNotEmpty, MaxLength(50)
- Responde: `{ contenido: string; id: number; tipo: string; nombre: string; version: string; activa: boolean; creadoEn: string; actualizadoEn: string }`

### PATCH /plantillas-legales/:id/activar

- Acceso: Roles: ROLES_ADMINISTRACION
- Código: HttpStatus.OK
- Ruta `id`: `number`
- Responde: `{ contenido: string; id: number; tipo: string; nombre: string; version: string; activa: boolean; creadoEn: string; actualizadoEn: string }`

### PATCH /plantillas-legales/:id/desactivar

- Acceso: Roles: ROLES_ADMINISTRACION
- Código: HttpStatus.OK
- Ruta `id`: `number`
- Responde: `{ contenido: string; id: number; tipo: string; nombre: string; version: string; activa: boolean; creadoEn: string; actualizadoEn: string }`

## `ExpedienteCreditoController`

Código: `src/modules/credito/presentation/http/expediente-credito.controller.ts`

### GET /credito/cliente/:clienteId/expediente

- Acceso: Roles: ROLES_CREDITO
- Ruta `clienteId`: `number`
- Responde: `{ expediente: null | { id: number; clienteId: number; fuenteIngresos: null | string; tieneDeudas: null | boolean; detalleDeudas: null | string; referencias: { id: number; nombre: string; telefono: string; relacion: string }[]; archivos: ({ id: number; tipo: string; url: string; descripcion: null | string; mimeType: string; size: number; creadoEn: string })[]; creadoEn: string; actualizadoEn: string } }`

### PUT /credito/cliente/:clienteId/expediente

- Acceso: Roles: ROLES_CREDITO
- Ruta `clienteId`: `number`
- Body `GuardarExpedienteDto`:
    - `fuenteIngresos?`: `string` — Recortar, IsString, MaxLength(500)
    - `tieneDeudas?`: `boolean` — IsBoolean
    - `detalleDeudas?`: `string` — Recortar, IsString, MaxLength(1000)
    - `referencias?`: `{ nombre: string; telefono: string; relacion: string }[]` — IsArray, ArrayMaxSize(10), ValidateNested
- Responde: `{ id: number; clienteId: number; fuenteIngresos: null | string; tieneDeudas: null | boolean; detalleDeudas: null | string; referencias: { id: number; nombre: string; telefono: string; relacion: string }[]; archivos: ({ id: number; tipo: string; url: string; descripcion: null | string; mimeType: string; size: number; creadoEn: string })[]; creadoEn: string; actualizadoEn: string }`

### POST /credito/cliente/:clienteId/expediente/archivos

- Acceso: Roles: ROLES_CREDITO
- Multipart: `FilesInterceptor('archivos', MAXIMO_ARCHIVOS_POR_ENVIO * 2, { limits: { fileSize: MAXIMO_BYTES_ARCHIVO + 2 * 1024 * 1024 }, })`
- Ruta `clienteId`: `number`
- Archivo `archivos`: `unknown[]`
- Body `SubirArchivosExpedienteDto`:
    - `tipos`: `('DPI' | 'CASA' | 'NEGOCIO' | 'RECIBO_LUZ' | 'OTRO')[]` — transforma, IsArray, IsEnum(TipoArchivoExpediente)
    - `descripciones?`: `string[]` — transforma, IsArray, IsString, MaxLength(200)
- Responde: `{ id: number; clienteId: number; fuenteIngresos: null | string; tieneDeudas: null | boolean; detalleDeudas: null | string; referencias: { id: number; nombre: string; telefono: string; relacion: string }[]; archivos: ({ id: number; tipo: string; url: string; descripcion: null | string; mimeType: string; size: number; creadoEn: string })[]; creadoEn: string; actualizadoEn: string }`

### DELETE /credito/cliente/:clienteId/expediente/archivos/:archivoId

- Acceso: Roles: ROLES_OFICINA
- Código: HttpStatus.NO_CONTENT
- Ruta `clienteId`: `number`
- Ruta `archivoId`: `number`
- Responde: `void`

### DELETE /credito/cliente/:clienteId/expediente

- Acceso: Roles: ROLES_OFICINA
- Código: HttpStatus.NO_CONTENT
- Ruta `clienteId`: `number`
- Responde: `void`

## `CreditoPagosController`

Código: `src/modules/credito/presentation/http/credito-pagos.controller.ts`

### POST /credito/:id/pagos

- Acceso: Roles: ROLES_CREDITO
- Ruta `id`: `number`
- Body `RegistrarPagoCreditoDto`:
    - `cuotaId`: `number` — IsInt, Min(1)
    - `monto`: `number` — IsNumber, Min(0.01)
    - `fechaPago?`: `string` — Matches(FECHA), IsDateString
    - `metodoPago`: `string` — Recortar, IsString, IsNotEmpty, MaxLength(60)
    - `referencia?`: `string` — Recortar, IsString, MaxLength(100)
    - `observacion?`: `string` — Recortar, IsString, MaxLength(500)
- Responde: `{ pagoId: number; montoAplicado: number; cuota: { id: number; montoPagado: number; saldo: number; estado: 'PENDIENTE' | 'PARCIAL' | 'PAGADA' | 'VENCIDA' }; credito: { id: number; estado: 'ACTIVO' | 'EN_MORA' | 'COMPLETADO' | 'CANCELADO' } }`

### POST /credito/:id/pagos/:pagoId/eliminar

- Acceso: Roles: ROLES_ADMINISTRACION · OperacionSensible
- Código: HttpStatus.OK
- Ruta `id`: `number`
- Ruta `pagoId`: `number`
- Body `EliminarPagoCreditoDto`:
    - `contrasenaActual`: `string` — IsString, IsNotEmpty, MaxLength(255)
- Responde: `{ credito: { id: number; estado: 'ACTIVO' | 'EN_MORA' | 'COMPLETADO' | 'CANCELADO' } }`

### POST /credito/:id/moras/:moraId/pagar

- Acceso: Roles: ROLES_CREDITO
- Código: HttpStatus.OK
- Ruta `id`: `number`
- Ruta `moraId`: `number`
- Responde: `{ credito: { id: number; estado: 'ACTIVO' | 'EN_MORA' | 'COMPLETADO' | 'CANCELADO' } }`

## `CreditoController`

Código: `src/modules/credito/presentation/http/credito.controller.ts`

### POST /credito

- Acceso: Roles: ROLES_CREDITO
- Body `CrearCreditoDto`:
    - `clienteId`: `number` — IsInt, Min(1)
    - `montoCapital`: `number` — IsNumber, Min(0.01)
    - `engancheMonto?`: `number` — IsNumber, Min(0)
    - `engancheFecha?`: `string` — Matches(FECHA), IsDateString
    - `interesPorcentaje?`: `number` — IsNumber, Min(0), Max(100)
    - `interesMoraPorcentaje?`: `number` — IsNumber, Min(0), Max(100)
    - `interesTipo?`: `'FIJO' | 'VARIABLE'` — IsEnum(InteresTipo)
    - `frecuencia`: `'MENSUAL' | 'QUINCENAL' | 'SEMANAL' | 'CUSTOM'` — IsEnum(FrecuenciaPago)
    - `plazoCuotas?`: `number` — IsInt, Min(1), Max(PLAZO_MAXIMO_CUOTAS)
    - `fechaInicio`: `string` — Matches(FECHA), IsDateString
    - `origenCredito?`: `'TIENDA' | 'CAMPO' | 'ONLINE' | 'REFERIDO' | 'USUARIO'` — IsEnum(OrigenCredito)
    - `observaciones?`: `string` — Recortar, IsString, MaxLength(1000)
    - `cuotas?`: `{ fechaVencimiento: string; montoCapital: number; montoInteres?: number }[]` — IsArray, ArrayMaxSize(PLAZO_MAXIMO_CUOTAS), ValidateNested
- Responde: `{ cuotas: ({ id: number; numeroCuota: number; fechaVenc: string; montoCapital: number; montoInteres: number; montoTotal: number; montoPagado: number; estado: string; moras: ({ id: number; diasMora: number; interes: number; estado: string; calculadoEn: string; pagadoEn: null | string })[] })[]; pagos: ({ id: number; montoTotal: number; fechaPago: string; metodoPago: null | string; referencia: null | string; observacion: null | string; registradoPor: null | { id: number; nombre: string }; aplicaciones: { cuotaId: number; numeroCuota: number; monto: number }[] })[]; id: number; clienteId: number; clienteNombre: string; estado: string; montoCapital: number; montoTotal: number; montoCuota: number; engancheMonto: number; interesPorcentaje: number; interesMoraPorcentaje: number; interesTipo: string; plazoCuotas: number; frecuencia: string; intervaloDias: number; fechaInicio: string; fechaFinEstimada: string; origenCredito: string; observaciones: null | string; creadoPor: null | { id: number; nombre: string }; creadoEn: string; resumen: { saldoPendiente: number; pagado: number; moraPendiente: number; cuotasPagadas: number; cuotasVencidas: number; proximaCuota: null | { numeroCuota: number; fechaVenc: string; saldo: number } } }`

### GET /credito

- Acceso: Roles: ROLES_CREDITO
- Query `ListarCreditosQueryDto`:
    - `estados?`: `('ACTIVO' | 'EN_MORA' | 'COMPLETADO' | 'CANCELADO')[]` — ComoArreglo, IsEnum(EstadoCredito)
    - `clienteId?`: `number` — IsInt, Min(1)
    - `page?`: `number` — IsInt, Min(1)
    - `limit?`: `number` — IsInt, Min(1), Max(LIMITE_MAXIMO)
    - `search?`: `string` — Recortar, IsString, MaxLength(255)
    - `sortDir?`: `'asc' | 'desc'` — IsIn(['asc', 'desc'])
- Responde: `{ data: ({ id: number; clienteId: number; clienteNombre: string; estado: string; montoCapital: number; montoTotal: number; montoCuota: number; engancheMonto: number; interesPorcentaje: number; interesMoraPorcentaje: number; interesTipo: string; plazoCuotas: number; frecuencia: string; intervaloDias: number; fechaInicio: string; fechaFinEstimada: string; origenCredito: string; observaciones: null | string; creadoPor: null | { id: number; nombre: string }; creadoEn: string; resumen: { saldoPendiente: number; pagado: number; moraPendiente: number; cuotasPagadas: number; cuotasVencidas: number; proximaCuota: null | { numeroCuota: number; fechaVenc: string; saldo: number } } })[]; meta: { total: number; page: number; limit: number; totalPages: number } }`

### GET /credito/contadores

- Acceso: Roles: ROLES_CREDITO
- Query `ContarCreditosQueryDto`:
    - `clienteId?`: `number` — IsInt, Min(1)
    - `search?`: `string` — Recortar, IsString, MaxLength(255)
- Responde: `{ porEstado: Record<string, number>; total: number }`

### GET /credito/cliente/:clienteId/calificacion

- Acceso: Roles: ROLES_CREDITO
- Ruta `clienteId`: `number`
- Responde: `{ calificacion: { facturasEvaluadas: number; puntualidadPct: number; promedioAtrasoDias: number; medianaAtrasoDias: number; aTiempoRecientes: number; puntaje: number; clasificacion: string }; facturas: { facturaId: number; fechaVencimiento: string; fechaPagada: string; pagadaATiempo: boolean; diferenciaDias: number }[] }`

### GET /credito/:id

- Acceso: Roles: ROLES_CREDITO
- Ruta `id`: `number`
- Responde: `{ cuotas: ({ id: number; numeroCuota: number; fechaVenc: string; montoCapital: number; montoInteres: number; montoTotal: number; montoPagado: number; estado: string; moras: ({ id: number; diasMora: number; interes: number; estado: string; calculadoEn: string; pagadoEn: null | string })[] })[]; pagos: ({ id: number; montoTotal: number; fechaPago: string; metodoPago: null | string; referencia: null | string; observacion: null | string; registradoPor: null | { id: number; nombre: string }; aplicaciones: { cuotaId: number; numeroCuota: number; monto: number }[] })[]; id: number; clienteId: number; clienteNombre: string; estado: string; montoCapital: number; montoTotal: number; montoCuota: number; engancheMonto: number; interesPorcentaje: number; interesMoraPorcentaje: number; interesTipo: string; plazoCuotas: number; frecuencia: string; intervaloDias: number; fechaInicio: string; fechaFinEstimada: string; origenCredito: string; observaciones: null | string; creadoPor: null | { id: number; nombre: string }; creadoEn: string; resumen: { saldoPendiente: number; pagado: number; moraPendiente: number; cuotasPagadas: number; cuotasVencidas: number; proximaCuota: null | { numeroCuota: number; fechaVenc: string; saldo: number } } }`
