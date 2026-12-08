# cobranza

## `CasoMoraController`

Código: `src/modules/cobranza/presentation/http/caso-mora.controller.ts`

### GET /cobranza/casos-mora/contadores

- Acceso: Roles: ROLES_COBRANZA
- Query `ContarCasosMoraQueryDto`:
    - `search?`: `string` — Recortar, IsString, MaxLength(255)
    - `clienteId?`: `number` — IsInt, Min(1)
    - `desde?`: `string` — Matches(FECHA), IsDateString
    - `hasta?`: `string` — Matches(FECHA), IsDateString
    - `zonaId?`: `number` — IsInt, Min(1)
    - `simulados?`: `boolean` — ComoBooleano, IsBoolean
- Responde: `{ porEstado: { ABIERTO: { cantidad: number; montoVencido: number }; EN_COLA: { cantidad: number; montoVencido: number }; SUSPENDIDO: { cantidad: number; montoVencido: number }; RESUELTO: { cantidad: number; montoVencido: number }; CANCELADO: { cantidad: number; montoVencido: number } }; total: { cantidad: number; montoVencido: number } }`

### GET /cobranza/casos-mora

- Acceso: Roles: ROLES_COBRANZA
- Query `ListarCasosMoraQueryDto`:
    - `estados?`: `('ABIERTO' | 'EN_COLA' | 'SUSPENDIDO' | 'RESUELTO' | 'CANCELADO')[]` — ComoArreglo, IsEnum(EstadoCasoMora)
    - `zonaId?`: `number` — IsInt, Min(1)
    - `clienteId?`: `number` — IsInt, Min(1)
    - `simulados?`: `boolean` — ComoBooleano, IsBoolean
    - `desde?`: `string` — Matches(FECHA), IsDateString
    - `hasta?`: `string` — Matches(FECHA), IsDateString
    - `sortBy?`: `'creadoEn' | 'cortarDesde' | 'montoVencido'` — IsEnum(OrdenCasosMora)
    - `page?`: `number` — IsInt, Min(1)
    - `limit?`: `number` — IsInt, Min(1), Max(LIMITE_MAXIMO)
    - `search?`: `string` — Recortar, IsString, MaxLength(255)
    - `sortDir?`: `'asc' | 'desc'` — IsIn(['asc', 'desc'])
- Responde: `{ data: ({ id: number; cliente: { id: number; nombre: string }; zona: { id: number; nombre: string }; estado: 'ABIERTO' | 'EN_COLA' | 'SUSPENDIDO' | 'RESUELTO' | 'CANCELADO'; estadoAviso: 'PENDIENTE' | 'ENVIADO' | 'NO_ENTREGABLE' | 'OMITIDO_SIMULACION'; simulado: boolean; facturasVencidas: number; montoVencido: number; umbralAplicado: number; diasGraciaAplicados: number; avisoEnviadoEn: null | string; avisoPrimerIntentoEn: null | string; cortarDesde: null | string; suspendidoEn: null | string; cerradoEn: null | string; motivoCierre: null | 'PAGO' | 'REACTIVADO' | 'CLIENTE_NO_ELEGIBLE' | 'EXCLUIDO_MANUAL' | 'CANCELADO_MANUAL' | 'CAMBIO_MODO_ZONA'; creadoEn: string })[]; meta: { total: number; page: number; limit: number; totalPages: number } }`

### GET /cobranza/casos-mora/:id

- Acceso: Roles: ROLES_COBRANZA
- Ruta `id`: `number`
- Responde: `{ facturaMasAntiguaId: null | number; cerradoPorId: null | number; cerradoPor: null | { id: number; nombre: string }; comentarioCierre: null | string; renglones: ({ id: number; loteCorteId: number; fechaLote: string; modoLote: 'SIMULACION' | 'REAL'; estado: 'PENDIENTE' | 'EN_PROCESO' | 'SUSPENDIDO' | 'FALLIDO' | 'BLOQUEADO_ROUTER' | 'EXCLUIDO' | 'OMITIDO_PAGADO' | 'OMITIDO_NO_APLICA' | 'SIN_CUENTA_PPPOE' | 'SIMULADO'; errorCodigo: null | string })[]; id: number; cliente: { id: number; nombre: string }; zona: { id: number; nombre: string }; estado: 'ABIERTO' | 'EN_COLA' | 'SUSPENDIDO' | 'RESUELTO' | 'CANCELADO'; estadoAviso: 'PENDIENTE' | 'ENVIADO' | 'NO_ENTREGABLE' | 'OMITIDO_SIMULACION'; simulado: boolean; facturasVencidas: number; montoVencido: number; umbralAplicado: number; diasGraciaAplicados: number; avisoEnviadoEn: null | string; avisoPrimerIntentoEn: null | string; cortarDesde: null | string; suspendidoEn: null | string; cerradoEn: null | string; motivoCierre: null | 'PAGO' | 'REACTIVADO' | 'CLIENTE_NO_ELEGIBLE' | 'EXCLUIDO_MANUAL' | 'CANCELADO_MANUAL' | 'CAMBIO_MODO_ZONA'; creadoEn: string }`

### POST /cobranza/casos-mora/:id/cancelar

- Acceso: Roles: ROLES_COBRANZA
- Código: 200
- Ruta `id`: `number`
- Body `CancelarCasoMoraDto`:
    - `motivo`: `string` — Recortar, IsString, MinLength(5), MaxLength(500)
- Responde: `{ facturaMasAntiguaId: null | number; cerradoPorId: null | number; cerradoPor: null | { id: number; nombre: string }; comentarioCierre: null | string; renglones: ({ id: number; loteCorteId: number; fechaLote: string; modoLote: 'SIMULACION' | 'REAL'; estado: 'PENDIENTE' | 'EN_PROCESO' | 'SUSPENDIDO' | 'FALLIDO' | 'BLOQUEADO_ROUTER' | 'EXCLUIDO' | 'OMITIDO_PAGADO' | 'OMITIDO_NO_APLICA' | 'SIN_CUENTA_PPPOE' | 'SIMULADO'; errorCodigo: null | string })[]; id: number; cliente: { id: number; nombre: string }; zona: { id: number; nombre: string }; estado: 'ABIERTO' | 'EN_COLA' | 'SUSPENDIDO' | 'RESUELTO' | 'CANCELADO'; estadoAviso: 'PENDIENTE' | 'ENVIADO' | 'NO_ENTREGABLE' | 'OMITIDO_SIMULACION'; simulado: boolean; facturasVencidas: number; montoVencido: number; umbralAplicado: number; diasGraciaAplicados: number; avisoEnviadoEn: null | string; avisoPrimerIntentoEn: null | string; cortarDesde: null | string; suspendidoEn: null | string; cerradoEn: null | string; motivoCierre: null | 'PAGO' | 'REACTIVADO' | 'CLIENTE_NO_ELEGIBLE' | 'EXCLUIDO_MANUAL' | 'CANCELADO_MANUAL' | 'CAMBIO_MODO_ZONA'; creadoEn: string }`

## `LoteCorteController`

Código: `src/modules/cobranza/presentation/http/lote-corte.controller.ts`

### GET /cobranza/lotes-corte/contadores

- Acceso: Roles: ROLES_COBRANZA
- Query `ContarLotesCorteQueryDto`:
    - `desde?`: `string` — Matches(FECHA), IsDateString
    - `hasta?`: `string` — Matches(FECHA), IsDateString
    - `zonaId?`: `number` — IsInt, Min(1)
    - `modo?`: `'SIMULACION' | 'REAL'` — IsEnum(ModoLoteCorte)
- Responde: `{ porEstado: { PENDIENTE_APROBACION: number; APROBADO: number; EN_EJECUCION: number; COMPLETADO: number; COMPLETADO_CON_PENDIENTES: number; CANCELADO: number }; total: number; corteActivo: boolean }`

### GET /cobranza/lotes-corte

- Acceso: Roles: ROLES_COBRANZA
- Query `ListarLotesCorteQueryDto`:
    - `estados?`: `('PENDIENTE_APROBACION' | 'APROBADO' | 'EN_EJECUCION' | 'COMPLETADO' | 'COMPLETADO_CON_PENDIENTES' | 'CANCELADO')[]` — ComoArreglo, IsEnum(EstadoLoteCorte)
    - `modo?`: `'SIMULACION' | 'REAL'` — IsEnum(ModoLoteCorte)
    - `zonaId?`: `number` — IsInt, Min(1)
    - `desde?`: `string` — Matches(FECHA), IsDateString
    - `hasta?`: `string` — Matches(FECHA), IsDateString
    - `sortBy?`: `'fechaOperativa' | 'creadoEn'` — IsEnum(OrdenLotesCorte)
    - `page?`: `number` — IsInt, Min(1)
    - `limit?`: `number` — IsInt, Min(1), Max(LIMITE_MAXIMO)
    - `search?`: `string` — Recortar, IsString, MaxLength(255)
    - `sortDir?`: `'asc' | 'desc'` — IsIn(['asc', 'desc'])
- Responde: `{ data: ({ id: number; zona: { id: number; nombre: string }; fechaOperativa: string; origen: 'CRON' | 'MANUAL'; modo: 'SIMULACION' | 'REAL'; estado: 'PENDIENTE_APROBACION' | 'APROBADO' | 'EN_EJECUCION' | 'COMPLETADO' | 'COMPLETADO_CON_PENDIENTES' | 'CANCELADO'; renglones: { total: number; porEstado: { PENDIENTE: number; EN_PROCESO: number; SUSPENDIDO: number; FALLIDO: number; BLOQUEADO_ROUTER: number; EXCLUIDO: number; OMITIDO_PAGADO: number; OMITIDO_NO_APLICA: number; SIN_CUENTA_PPPOE: number; SIMULADO: number }; montoVencido: number }; creadoPorId: null | number; creadoPor: null | { id: number; nombre: string }; aprobadoPorId: null | number; aprobadoPor: null | { id: number; nombre: string }; aprobadoEn: null | string; ejecucionIniciadaEn: null | string; ejecucionTerminadaEn: null | string; canceladoEn: null | string; creadoEn: string })[]; meta: { total: number; page: number; limit: number; totalPages: number } }`

### GET /cobranza/lotes-corte/:id

- Acceso: Roles: ROLES_COBRANZA
- Ruta `id`: `number`
- Responde: `{ ejecutadoPorId: null | number; ejecutadoPor: null | { id: number; nombre: string }; canceladoPorId: null | number; canceladoPor: null | { id: number; nombre: string }; motivoCancelacion: null | string; detalleRenglones: ({ id: number; casoMoraId: number; cliente: { id: number; nombre: string }; router: null | { id: number; nombre: string }; cuentaPppoeId: null | number; estado: 'PENDIENTE' | 'EN_PROCESO' | 'SUSPENDIDO' | 'FALLIDO' | 'BLOQUEADO_ROUTER' | 'EXCLUIDO' | 'OMITIDO_PAGADO' | 'OMITIDO_NO_APLICA' | 'SIN_CUENTA_PPPOE' | 'SIMULADO'; facturasVencidas: number; montoVencido: number; sinAviso: boolean; intentos: number; pppoeOperacionId: null | number; errorCodigo: null | string; errorMensaje: null | string; excluidoPorId: null | number; excluidoPor: null | { id: number; nombre: string }; excluidoEn: null | string; motivoExclusion: null | string })[]; eventos: ({ id: number; tipo: 'CREADO' | 'APROBADO' | 'CANCELADO' | 'EJECUCION_INICIADA' | 'EJECUCION_TERMINADA' | 'RENGLON_EXCLUIDO' | 'RENGLON_REINTENTADO'; renglonCorteId: null | number; usuarioId: null | number; usuario: null | { id: number; nombre: string }; detalle: null | Record<string, unknown>; creadoEn: string })[]; id: number; zona: { id: number; nombre: string }; fechaOperativa: string; origen: 'CRON' | 'MANUAL'; modo: 'SIMULACION' | 'REAL'; estado: 'PENDIENTE_APROBACION' | 'APROBADO' | 'EN_EJECUCION' | 'COMPLETADO' | 'COMPLETADO_CON_PENDIENTES' | 'CANCELADO'; renglones: { total: number; porEstado: { PENDIENTE: number; EN_PROCESO: number; SUSPENDIDO: number; FALLIDO: number; BLOQUEADO_ROUTER: number; EXCLUIDO: number; OMITIDO_PAGADO: number; OMITIDO_NO_APLICA: number; SIN_CUENTA_PPPOE: number; SIMULADO: number }; montoVencido: number }; creadoPorId: null | number; creadoPor: null | { id: number; nombre: str…`

### POST /cobranza/lotes-corte/:id/aprobar

- Acceso: Roles: ROLES_COBRANZA · OperacionSensible
- Código: 200
- Ruta `id`: `number`
- Body `ContrasenaLoteCorteDto`:
    - `contrasenaActual`: `string` — IsString, IsNotEmpty
- Responde: `{ ejecutadoPorId: null | number; ejecutadoPor: null | { id: number; nombre: string }; canceladoPorId: null | number; canceladoPor: null | { id: number; nombre: string }; motivoCancelacion: null | string; detalleRenglones: ({ id: number; casoMoraId: number; cliente: { id: number; nombre: string }; router: null | { id: number; nombre: string }; cuentaPppoeId: null | number; estado: 'PENDIENTE' | 'EN_PROCESO' | 'SUSPENDIDO' | 'FALLIDO' | 'BLOQUEADO_ROUTER' | 'EXCLUIDO' | 'OMITIDO_PAGADO' | 'OMITIDO_NO_APLICA' | 'SIN_CUENTA_PPPOE' | 'SIMULADO'; facturasVencidas: number; montoVencido: number; sinAviso: boolean; intentos: number; pppoeOperacionId: null | number; errorCodigo: null | string; errorMensaje: null | string; excluidoPorId: null | number; excluidoPor: null | { id: number; nombre: string }; excluidoEn: null | string; motivoExclusion: null | string })[]; eventos: ({ id: number; tipo: 'CREADO' | 'APROBADO' | 'CANCELADO' | 'EJECUCION_INICIADA' | 'EJECUCION_TERMINADA' | 'RENGLON_EXCLUIDO' | 'RENGLON_REINTENTADO'; renglonCorteId: null | number; usuarioId: null | number; usuario: null | { id: number; nombre: string }; detalle: null | Record<string, unknown>; creadoEn: string })[]; id: number; zona: { id: number; nombre: string }; fechaOperativa: string; origen: 'CRON' | 'MANUAL'; modo: 'SIMULACION' | 'REAL'; estado: 'PENDIENTE_APROBACION' | 'APROBADO' | 'EN_EJECUCION' | 'COMPLETADO' | 'COMPLETADO_CON_PENDIENTES' | 'CANCELADO'; renglones: { total: number; porEstado: { PENDIENTE: number; EN_PROCESO: number; SUSPENDIDO: number; FALLIDO: number; BLOQUEADO_ROUTER: number; EXCLUIDO: number; OMITIDO_PAGADO: number; OMITIDO_NO_APLICA: number; SIN_CUENTA_PPPOE: number; SIMULADO: number }; montoVencido: number }; creadoPorId: null | number; creadoPor: null | { id: number; nombre: str…`

### POST /cobranza/lotes-corte/:id/cancelar

- Acceso: Roles: ROLES_COBRANZA
- Código: 200
- Ruta `id`: `number`
- Body `MotivoLoteCorteDto`:
    - `motivo`: `string` — Recortar, IsString, Length(5, 500)
- Responde: `{ ejecutadoPorId: null | number; ejecutadoPor: null | { id: number; nombre: string }; canceladoPorId: null | number; canceladoPor: null | { id: number; nombre: string }; motivoCancelacion: null | string; detalleRenglones: ({ id: number; casoMoraId: number; cliente: { id: number; nombre: string }; router: null | { id: number; nombre: string }; cuentaPppoeId: null | number; estado: 'PENDIENTE' | 'EN_PROCESO' | 'SUSPENDIDO' | 'FALLIDO' | 'BLOQUEADO_ROUTER' | 'EXCLUIDO' | 'OMITIDO_PAGADO' | 'OMITIDO_NO_APLICA' | 'SIN_CUENTA_PPPOE' | 'SIMULADO'; facturasVencidas: number; montoVencido: number; sinAviso: boolean; intentos: number; pppoeOperacionId: null | number; errorCodigo: null | string; errorMensaje: null | string; excluidoPorId: null | number; excluidoPor: null | { id: number; nombre: string }; excluidoEn: null | string; motivoExclusion: null | string })[]; eventos: ({ id: number; tipo: 'CREADO' | 'APROBADO' | 'CANCELADO' | 'EJECUCION_INICIADA' | 'EJECUCION_TERMINADA' | 'RENGLON_EXCLUIDO' | 'RENGLON_REINTENTADO'; renglonCorteId: null | number; usuarioId: null | number; usuario: null | { id: number; nombre: string }; detalle: null | Record<string, unknown>; creadoEn: string })[]; id: number; zona: { id: number; nombre: string }; fechaOperativa: string; origen: 'CRON' | 'MANUAL'; modo: 'SIMULACION' | 'REAL'; estado: 'PENDIENTE_APROBACION' | 'APROBADO' | 'EN_EJECUCION' | 'COMPLETADO' | 'COMPLETADO_CON_PENDIENTES' | 'CANCELADO'; renglones: { total: number; porEstado: { PENDIENTE: number; EN_PROCESO: number; SUSPENDIDO: number; FALLIDO: number; BLOQUEADO_ROUTER: number; EXCLUIDO: number; OMITIDO_PAGADO: number; OMITIDO_NO_APLICA: number; SIN_CUENTA_PPPOE: number; SIMULADO: number }; montoVencido: number }; creadoPorId: null | number; creadoPor: null | { id: number; nombre: str…`

### POST /cobranza/lotes-corte/:id/renglones/:renglonId/excluir

- Acceso: Roles: ROLES_COBRANZA
- Código: 200
- Ruta `id`: `number`
- Ruta `renglonId`: `number`
- Body `MotivoLoteCorteDto`:
    - `motivo`: `string` — Recortar, IsString, Length(5, 500)
- Responde: `{ ejecutadoPorId: null | number; ejecutadoPor: null | { id: number; nombre: string }; canceladoPorId: null | number; canceladoPor: null | { id: number; nombre: string }; motivoCancelacion: null | string; detalleRenglones: ({ id: number; casoMoraId: number; cliente: { id: number; nombre: string }; router: null | { id: number; nombre: string }; cuentaPppoeId: null | number; estado: 'PENDIENTE' | 'EN_PROCESO' | 'SUSPENDIDO' | 'FALLIDO' | 'BLOQUEADO_ROUTER' | 'EXCLUIDO' | 'OMITIDO_PAGADO' | 'OMITIDO_NO_APLICA' | 'SIN_CUENTA_PPPOE' | 'SIMULADO'; facturasVencidas: number; montoVencido: number; sinAviso: boolean; intentos: number; pppoeOperacionId: null | number; errorCodigo: null | string; errorMensaje: null | string; excluidoPorId: null | number; excluidoPor: null | { id: number; nombre: string }; excluidoEn: null | string; motivoExclusion: null | string })[]; eventos: ({ id: number; tipo: 'CREADO' | 'APROBADO' | 'CANCELADO' | 'EJECUCION_INICIADA' | 'EJECUCION_TERMINADA' | 'RENGLON_EXCLUIDO' | 'RENGLON_REINTENTADO'; renglonCorteId: null | number; usuarioId: null | number; usuario: null | { id: number; nombre: string }; detalle: null | Record<string, unknown>; creadoEn: string })[]; id: number; zona: { id: number; nombre: string }; fechaOperativa: string; origen: 'CRON' | 'MANUAL'; modo: 'SIMULACION' | 'REAL'; estado: 'PENDIENTE_APROBACION' | 'APROBADO' | 'EN_EJECUCION' | 'COMPLETADO' | 'COMPLETADO_CON_PENDIENTES' | 'CANCELADO'; renglones: { total: number; porEstado: { PENDIENTE: number; EN_PROCESO: number; SUSPENDIDO: number; FALLIDO: number; BLOQUEADO_ROUTER: number; EXCLUIDO: number; OMITIDO_PAGADO: number; OMITIDO_NO_APLICA: number; SIN_CUENTA_PPPOE: number; SIMULADO: number }; montoVencido: number }; creadoPorId: null | number; creadoPor: null | { id: number; nombre: str…`

### POST /cobranza/lotes-corte/:id/renglones/:renglonId/reintentar

- Acceso: Roles: ROLES_COBRANZA · OperacionSensible
- Código: 200
- Ruta `id`: `number`
- Ruta `renglonId`: `number`
- Body `ContrasenaLoteCorteDto`:
    - `contrasenaActual`: `string` — IsString, IsNotEmpty
- Responde: `{ ejecutadoPorId: null | number; ejecutadoPor: null | { id: number; nombre: string }; canceladoPorId: null | number; canceladoPor: null | { id: number; nombre: string }; motivoCancelacion: null | string; detalleRenglones: ({ id: number; casoMoraId: number; cliente: { id: number; nombre: string }; router: null | { id: number; nombre: string }; cuentaPppoeId: null | number; estado: 'PENDIENTE' | 'EN_PROCESO' | 'SUSPENDIDO' | 'FALLIDO' | 'BLOQUEADO_ROUTER' | 'EXCLUIDO' | 'OMITIDO_PAGADO' | 'OMITIDO_NO_APLICA' | 'SIN_CUENTA_PPPOE' | 'SIMULADO'; facturasVencidas: number; montoVencido: number; sinAviso: boolean; intentos: number; pppoeOperacionId: null | number; errorCodigo: null | string; errorMensaje: null | string; excluidoPorId: null | number; excluidoPor: null | { id: number; nombre: string }; excluidoEn: null | string; motivoExclusion: null | string })[]; eventos: ({ id: number; tipo: 'CREADO' | 'APROBADO' | 'CANCELADO' | 'EJECUCION_INICIADA' | 'EJECUCION_TERMINADA' | 'RENGLON_EXCLUIDO' | 'RENGLON_REINTENTADO'; renglonCorteId: null | number; usuarioId: null | number; usuario: null | { id: number; nombre: string }; detalle: null | Record<string, unknown>; creadoEn: string })[]; id: number; zona: { id: number; nombre: string }; fechaOperativa: string; origen: 'CRON' | 'MANUAL'; modo: 'SIMULACION' | 'REAL'; estado: 'PENDIENTE_APROBACION' | 'APROBADO' | 'EN_EJECUCION' | 'COMPLETADO' | 'COMPLETADO_CON_PENDIENTES' | 'CANCELADO'; renglones: { total: number; porEstado: { PENDIENTE: number; EN_PROCESO: number; SUSPENDIDO: number; FALLIDO: number; BLOQUEADO_ROUTER: number; EXCLUIDO: number; OMITIDO_PAGADO: number; OMITIDO_NO_APLICA: number; SIN_CUENTA_PPPOE: number; SIMULADO: number }; montoVencido: number }; creadoPorId: null | number; creadoPor: null | { id: number; nombre: str…`
