# excel-reports

## `ExcelReportsController`

Código: `src/modules/excel-reports/presentation/controllers/cliente-report/excel-reports.controller.ts`

### GET /excel-reports/clientes

- Acceso: Roles: ROLES_OFICINA
- Query `ExportarClientesReporteDto`:
    - `search?`: `string` — IsString
    - `estado?`: `'ACTIVO' | 'SUSPENDIDO' | 'DESINSTALADO' | 'PENDIENTE_ACTIVO' | 'EN_INSTALACION' | 'PAGO_PENDIENTE' | 'ATRASADO' | 'MOROSO'` — IsEnum(EstadoCliente)
    - `estadoCobranza?`: `'PAGO_PENDIENTE' | 'ATRASADO' | 'MOROSO' | 'AL_DIA'` — IsEnum(EstadoCobranzaCliente)
    - `servicioInternetId?`: `number` — IsInt, Min(1)
    - `sectorId?`: `number` — IsInt, Min(1)
    - `municipioId?`: `number` — IsInt, Min(1)
    - `departamentoId?`: `number` — IsInt, Min(1)
    - `fechaCreadoDesde?`: `string` — IsDateString
    - `fechaCreadoHasta?`: `string` — IsDateString
    - `incluirEliminados?`: `boolean` — transforma, IsBoolean
- Responde: `StreamableFile`

### GET /excel-reports/tickets

- Acceso: Roles: ROLES_OFICINA
- Query `ExportarTicketsReporteDto`:
    - `fechaDesde?`: `string` — Matches(/^\d{4}-\d{2}-\d{2}$/), IsDateString
    - `fechaHasta?`: `string` — Matches(/^\d{4}-\d{2}-\d{2}$/), IsDateString
    - `agrupacion?`: `'AUTO' | 'DIA' | 'SEMANA' | 'MES'` — IsEnum(TicketReporteAgrupacion)
    - `modoFecha?`: `'APERTURA' | 'CIERRE' | 'ACTUALIZACION' | 'ACTIVIDAD'` — IsEnum(TicketReporteModoFecha)
    - `estados?`: `('NUEVO' | 'ABIERTA' | 'EN_PROCESO' | 'PENDIENTE' | 'PENDIENTE_CLIENTE' | 'PENDIENTE_TECNICO' | 'PENDIENTE_REVISION' | 'RESUELTA' | 'CERRADO' | 'CANCELADA' | 'ARCHIVADA')[]` — transforma, IsArray, IsEnum(TicketReporteEstado)
    - `prioridades?`: `('BAJA' | 'MEDIA' | 'ALTA' | 'URGENTE')[]` — transforma, IsArray, IsEnum(TicketReportePrioridad)
    - `etiquetaIds?`: `number[]` — transforma, IsArray, IsInt, Min(1)
    - `tecnicoIds?`: `number[]` — transforma, IsArray, IsInt, Min(1)
    - `clienteId?`: `number` — IsInt, Min(1)
- Responde: `StreamableFile`

### GET /excel-reports/facturacion

- Acceso: Roles: ROLES_OFICINA
- Query `ExportarFacturacionReporteDto`:
    - `periodoDesde?`: `string` — Matches(/^(?:19\d{2}|[2-9]\d{3})(?:0[1-9]|1[0-2])$/)
    - `periodoHasta?`: `string` — Matches(/^(?:19\d{2}|[2-9]\d{3})(?:0[1-9]|1[0-2])$/)
    - `mesesProyeccion?`: `number` — IsInt, Min(0), Max(24)
    - `estadosFactura?`: `('PENDIENTE' | 'PAGADA' | 'VENCIDA' | 'ANULADA' | 'PARCIAL')[]` — transforma, IsArray, IsEnum(FacturacionReporteEstadoFactura)
    - `zonaIds?`: `number[]` — transforma, IsArray, IsInt, Min(1)
    - `creadorIds?`: `number[]` — transforma, IsArray, IsInt, Min(1)
    - `clienteId?`: `number` — IsInt, Min(1)
    - `metodosPago?`: `('EFECTIVO' | 'TARJETA' | 'DEPOSITO' | 'PAYPAL' | 'PENDIENTE' | 'OTRO')[]` — transforma, IsArray, IsEnum(FacturacionReporteMetodoPago)
    - `origenesPago?`: `('RUTA' | 'OFICINA' | 'TRANSFERENCIA' | 'EN_LINEA')[]` — transforma, IsArray, IsEnum(FacturacionReporteOrigenPago)
    - `cobradorIds?`: `number[]` — transforma, IsArray, IsInt, Min(1)
    - `rutaIds?`: `number[]` — transforma, IsArray, IsInt, Min(1)
- Responde: `StreamableFile`

### GET /excel-reports/cobranza

- Acceso: Roles: ROLES_OFICINA
- Query `ExportarCobranzaReporteDto`:
    - `fechaDesde?`: `string` — Matches(DIA)
    - `fechaHasta?`: `string` — Matches(DIA)
    - `metodosPago?`: `('EFECTIVO' | 'TARJETA' | 'DEPOSITO' | 'PAYPAL' | 'PENDIENTE' | 'OTRO')[]` — transforma, IsArray, IsEnum(FacturacionReporteMetodoPago)
    - `origenesPago?`: `('RUTA' | 'OFICINA' | 'TRANSFERENCIA' | 'EN_LINEA')[]` — transforma, IsArray, IsEnum(FacturacionReporteOrigenPago)
    - `cobradorIds?`: `number[]` — transforma, IsArray, IsInt, Min(1)
    - `rutaIds?`: `number[]` — transforma, IsArray, IsInt, Min(1)
    - `zonaIds?`: `number[]` — transforma, IsArray, IsInt, Min(1)
- Responde: `StreamableFile`

### GET /excel-reports/morosidad

- Acceso: Roles: ROLES_OFICINA
- Query `ExportarMorosidadReporteDto`:
    - `zonaIds?`: `number[]` — transforma, IsArray, IsInt, Min(1)
    - `sectorIds?`: `number[]` — transforma, IsArray, IsInt, Min(1)
    - `estadosCobranza?`: `('PAGO_PENDIENTE' | 'ATRASADO' | 'MOROSO' | 'AL_DIA')[]` — transforma, IsArray, IsEnum(EstadoCobranzaCliente)
    - `diasAtrasoMinimo?`: `number` — transforma, IsInt, Min(0), Max(3650)
- Responde: `StreamableFile`

### GET /excel-reports/ingresos-por-plan

- Acceso: Roles: ROLES_OFICINA
- Query `ExportarIngresosPlanReporteDto`:
    - `periodoDesde?`: `string` — Matches(PERIODO)
    - `periodoHasta?`: `string` — Matches(PERIODO)
    - `planIds?`: `number[]` — transforma, IsArray, IsInt, Min(1)
    - `zonaIds?`: `number[]` — transforma, IsArray, IsInt, Min(1)
- Responde: `StreamableFile`

### GET /excel-reports/matriz-pagos

- Acceso: Roles: ROLES_OFICINA
- Query `ExportarMatrizPagosReporteDto`:
    - `periodoDesde?`: `string` — Matches(PERIODO)
    - `periodoHasta?`: `string` — Matches(PERIODO)
    - `zonaIds?`: `number[]` — transforma, IsArray, IsInt, Min(1)
    - `sectorIds?`: `number[]` — transforma, IsArray, IsInt, Min(1)
    - `clienteIds?`: `number[]` — transforma, IsArray, ArrayMaxSize(1000), IsInt, Min(1)
    - `soloConDeuda?`: `boolean` — transforma, IsBoolean
- Responde: `StreamableFile`

### GET /excel-reports/clientes-pppoe

- Acceso: Roles: ROLES_OFICINA
- Query `ExportarPppoeReporteDto`:
    - `zonaIds?`: `number[]` — transforma, IsArray, IsInt, Min(1)
    - `sectorIds?`: `number[]` — transforma, IsArray, IsInt, Min(1)
    - `estadosCliente?`: `('ACTIVO' | 'SUSPENDIDO' | 'PENDIENTE_ACTIVO' | 'EN_INSTALACION')[]` — transforma, IsArray, IsIn(ESTADOS_CLIENTE_PPPOE)
- Responde: `StreamableFile`

### GET /excel-reports/productividad-tecnica

- Acceso: Roles: ROLES_OFICINA
- Query `ExportarProductividadReporteDto`:
    - `fechaDesde?`: `string` — Matches(DIA)
    - `fechaHasta?`: `string` — Matches(DIA)
    - `tecnicoIds?`: `number[]` — transforma, IsArray, IsInt, Min(1)
- Responde: `StreamableFile`
