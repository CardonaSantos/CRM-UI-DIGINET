# facturacion

## `FacturaEliminacionController`

Código: `src/modules/facturacion/presentation/http/factura-eliminacion.controller.ts`

### GET /factura-eliminacion

- Acceso: Roles: ROLES_SIN_COBRADOR
- Query `PaginacionQueryDto`:
    - `page?`: `number` — IsInt, Min(1)
    - `limit?`: `number` — IsInt, Min(1), Max(LIMITE_MAXIMO)
    - `search?`: `string` — Recortar, IsString, MaxLength(255)
    - `sortDir?`: `'asc' | 'desc'` — IsIn(['asc', 'desc'])
- Responde: `{ data: ({ id: number; facturaId: null | number; clienteId: number; cliente: null | { id: number; nombre: string }; periodo: string; montoPago: number; fechaPagoEsperada: string; fechaEliminacion: string; motivo: null | string; usuario: null | { id: number; nombre: string; rol: string } })[]; meta: { total: number; page: number; limit: number; totalPages: number } }`

## `FacturacionController`

Código: `src/modules/facturacion/presentation/http/facturacion.controller.ts`

### POST /facturacion/create-new-payment

- Acceso: cualquier sesión
- Body `RegistrarPagoDto`:
    - `fechaPago?`: `null | ISO` — IsDate
    - `facturaInternetId`: `number` — IsInt, Min(1)
    - `clienteId`: `number` — IsInt, Min(1)
    - `montoPagado`: `number` — IsNumber, Min(0.01)
    - `metodoPago`: `'EFECTIVO' | 'TARJETA' | 'DEPOSITO' | 'PAYPAL' | 'PENDIENTE' | 'OTRO'` — IsEnum(MetodoPago)
    - `numeroBoleta?`: `null | string` — IsString, MaxLength(100)
- Responde: `{ pagoId: number; facturaId: number; estadoFacturaInternet: 'PENDIENTE' | 'PARCIAL' | 'VENCIDA' | 'PAGADA' | 'ANULADA'; saldoPendiente: number; estadoCobranza: 'AL_DIA' | 'PAGO_PENDIENTE' | 'ATRASADO' | 'MOROSO' }`

### POST /facturacion/create-new-payment-for-ruta

- Acceso: cualquier sesión
- Body `RegistrarPagoRutaDto`:
    - `rutaId`: `number` — IsInt, Min(1)
    - `facturaInternetId`: `number` — IsInt, Min(1)
    - `clienteId`: `number` — IsInt, Min(1)
    - `montoPagado`: `number` — IsNumber, Min(0.01)
    - `metodoPago`: `'EFECTIVO' | 'TARJETA' | 'DEPOSITO' | 'PAYPAL' | 'PENDIENTE' | 'OTRO'` — IsEnum(MetodoPago)
    - `numeroBoleta?`: `null | string` — IsString, MaxLength(100)
- Responde: `{ pagoId: number; facturaId: number; estadoFacturaInternet: 'PENDIENTE' | 'PARCIAL' | 'VENCIDA' | 'PAGADA' | 'ANULADA'; saldoPendiente: number; estadoCobranza: 'AL_DIA' | 'PAGO_PENDIENTE' | 'ATRASADO' | 'MOROSO' }`

### DELETE /facturacion/delete-one-payment/:id

- Acceso: Roles: ROLES_SIN_COBRADOR
- Ruta `id`: `number`
- Body `EliminarPagoDto`:
    - `motivo`: `string` — Recortar, IsString, IsNotEmpty, MaxLength(500)
- Responde: `{ pagoId: number; facturaId: number; estadoFacturaInternet: 'PENDIENTE' | 'PARCIAL' | 'VENCIDA' | 'PAGADA' | 'ANULADA'; saldoPendiente: number; estadoCobranza: 'AL_DIA' | 'PAGO_PENDIENTE' | 'ATRASADO' | 'MOROSO' }`

### POST /facturacion/generate-factura-internet

- Acceso: cualquier sesión
- Body `GenerarFacturaDto`:
    - `mes`: `number` — IsInt, Min(1), Max(12)
    - `clienteId`: `number` — IsInt, Min(1)
    - `anio`: `number` — IsInt, Min(2000), Max(2100)
- Responde: `{ id: number; clienteId: number; periodo: string; estadoFacturaInternet: 'PENDIENTE' | 'PARCIAL' | 'VENCIDA' | 'PAGADA' | 'ANULADA'; montoPago: number; saldoPendiente: number; detalleFactura: null | string; fechaPagoEsperada: null | string; fechaPagada: null | string }`

### POST /facturacion/generate-factura-internet-multiple

- Acceso: cualquier sesión
- Body `GenerarFacturasDto`:
    - `mesInicio`: `number` — IsInt, Min(1), Max(12)
    - `mesFin`: `number` — IsInt, Min(1), Max(12)
    - `clienteId`: `number` — IsInt, Min(1)
    - `anio`: `number` — IsInt, Min(2000), Max(2100)
- Responde: `({ id: number; clienteId: number; periodo: string; estadoFacturaInternet: 'PENDIENTE' | 'PARCIAL' | 'VENCIDA' | 'PAGADA' | 'ANULADA'; montoPago: number; saldoPendiente: number; detalleFactura: null | string; fechaPagoEsperada: null | string; fechaPagada: null | string })[]`

### PATCH /facturacion/update-factura/:id

- Acceso: Roles: ROLES_SIN_COBRADOR
- Ruta `id`: `number`
- Body `EditarFacturaDto`:
    - `montoPago?`: `number` — siLlega, IsNumber, Min(0)
    - `detalleFactura?`: `string` — siLlega, IsString, MaxLength(500)
    - `fechaPagoEsperada?`: `ISO` — siLlega, IsDate
    - `anulada?`: `boolean` — siLlega, IsBoolean
- Responde: `{ id: number; clienteId: number; periodo: string; estadoFacturaInternet: 'PENDIENTE' | 'PARCIAL' | 'VENCIDA' | 'PAGADA' | 'ANULADA'; montoPago: number; saldoPendiente: number; detalleFactura: null | string; fechaPagoEsperada: null | string; fechaPagada: null | string }`

### DELETE /facturacion/delete-one-factura

- Acceso: Roles: ROLES_SIN_COBRADOR
- Body `EliminarFacturaDto`:
    - `facturaId`: `number` — IsInt, Min(1)
    - `motivo`: `string` — Recortar, IsString, IsNotEmpty, MaxLength(500)
- Responde: `{ facturaId: number; clienteId: number; estadoCobranza: 'AL_DIA' | 'PAGO_PENDIENTE' | 'ATRASADO' | 'MOROSO' }`

### GET /facturacion/facturacion-to-table

- Acceso: cualquier sesión
- Query `ListarFacturasQueryDto`:
    - `zonaId?`: `number` — IsInt, Min(1)
    - `municipioId?`: `number` — IsInt, Min(1)
    - `departamentoId?`: `number` — IsInt, Min(1)
    - `sectorId?`: `number` — IsInt, Min(1)
    - `estado?`: `'PENDIENTE' | 'PARCIAL' | 'VENCIDA' | 'PAGADA' | 'ANULADA'` — IsEnum(EstadoFactura)
    - `mes?`: `string` — Matches(/^\d{4}-(0[1-9]|1[0-2])$/)
    - `cobradorId?`: `number` — IsInt, Min(1)
    - `pagoDesde?`: `string` — Matches(/^\d{4}-\d{2}-\d{2}$/), IsISO8601
    - `pagoHasta?`: `string` — Matches(/^\d{4}-\d{2}-\d{2}$/), IsISO8601
    - `page?`: `number` — IsInt, Min(1)
    - `limit?`: `number` — IsInt, Min(1), Max(LIMITE_MAXIMO)
    - `search?`: `string` — Recortar, IsString, MaxLength(255)
    - `sortDir?`: `'asc' | 'desc'` — IsIn(['asc', 'desc'])
- Responde: `{ resumen: { facturadas: number; cobradas: number; porCobrar: number; montoFacturado: number; montoCobrado: number; montoPorCobrar: number; pagosFiltrados: null | { cantidad: number; monto: number } }; data: ({ id: number; estadoFacturaInternet: 'PENDIENTE' | 'PARCIAL' | 'VENCIDA' | 'PAGADA' | 'ANULADA'; cliente: { id: number; nombre: string; telefono: null | string }; direccionIp: null | string; sector: null | { id: number; nombre: string }; municipioId: null | number; departamentoId: null | number; facturacionZonaId: null | number; montoPago: number; saldoPendiente: number; creadoEn: string; fechaPagoEsperada: null | string; cobradores: string[] })[]; meta: { total: number; page: number; limit: number; totalPages: number } }`

### GET /facturacion/facturas-excel

- Acceso: Roles: ROLES_SIN_TECNICO
- Query `ListarFacturasQueryDto`:
    - `zonaId?`: `number` — IsInt, Min(1)
    - `municipioId?`: `number` — IsInt, Min(1)
    - `departamentoId?`: `number` — IsInt, Min(1)
    - `sectorId?`: `number` — IsInt, Min(1)
    - `estado?`: `'PENDIENTE' | 'PARCIAL' | 'VENCIDA' | 'PAGADA' | 'ANULADA'` — IsEnum(EstadoFactura)
    - `mes?`: `string` — Matches(/^\d{4}-(0[1-9]|1[0-2])$/)
    - `cobradorId?`: `number` — IsInt, Min(1)
    - `pagoDesde?`: `string` — Matches(/^\d{4}-\d{2}-\d{2}$/), IsISO8601
    - `pagoHasta?`: `string` — Matches(/^\d{4}-\d{2}-\d{2}$/), IsISO8601
    - `page?`: `number` — IsInt, Min(1)
    - `limit?`: `number` — IsInt, Min(1), Max(LIMITE_MAXIMO)
    - `search?`: `string` — Recortar, IsString, MaxLength(255)
    - `sortDir?`: `'asc' | 'desc'` — IsIn(['asc', 'desc'])
- Responde: `StreamableFile`

### GET /facturacion/get-facturacion-with-payments/:id

- Acceso: cualquier sesión
- Ruta `id`: `number`
- Responde: `{ id: number; estadoFacturaInternet: 'PENDIENTE' | 'PARCIAL' | 'VENCIDA' | 'PAGADA' | 'ANULADA'; periodo: string; montoPago: number; saldoPendiente: number; detalleFactura: null | string; creadoEn: string; fechaPagoEsperada: null | string; fechaPagada: null | string; creador: null | { id: number; nombre: string; rol: string }; clienteId: number; cliente: { id: number; nombre: string; apellidos: null | string; telefono: null | string; direccion: null | string; dpi: null | string; estadoCliente: string; servicioInternet: null | { id: number; nombre: string; velocidad: null | string; precio: number }; facturacionZona: null | { id: number; nombre: string } }; pagos: ({ cobrador: null | { id: number; nombre: string; rol: string }; id: number; montoPagado: number; metodoPago: 'EFECTIVO' | 'TARJETA' | 'DEPOSITO' | 'PAYPAL' | 'PENDIENTE' | 'OTRO'; numeroBoleta: null | string; fechaPago: string; creadoEn: string })[]; recordatorios: { id: number; fechaEnvio: string; medioEnvio: string }[]; facturasPendientes: ({ id: number; estadoFacturaInternet: 'PENDIENTE' | 'PARCIAL' | 'VENCIDA' | 'PAGADA' | 'ANULADA'; montoPago: number; saldoPendiente: number; fechaPagoEsperada: null | string })[] }`

### GET /facturacion/factura-to-pdf/:id

- Acceso: cualquier sesión
- Ruta `id`: `number`
- Responde: `{ id: number; estadoFacturaInternet: 'PENDIENTE' | 'PARCIAL' | 'VENCIDA' | 'PAGADA' | 'ANULADA'; periodo: string; montoPago: number; saldoPendiente: number; detalleFactura: null | string; creadoEn: string; fechaPagoEsperada: null | string; cliente: { id: number; nombre: string; apellidos: null | string; dpi: null | string }; empresa: { nombre: string; direccion: null | string; correo: null | string; pbx: null | string; sitioWeb: null | string; telefono: null | string; nit: null | string }; pagos: ({ id: number; montoPagado: number; metodoPago: 'EFECTIVO' | 'TARJETA' | 'DEPOSITO' | 'PAYPAL' | 'PENDIENTE' | 'OTRO'; numeroBoleta: null | string; fechaPago: string; creadoEn: string })[] }`

### GET /facturacion/get-factura-to-edit/:id

- Acceso: Roles: ROLES_SIN_COBRADOR
- Ruta `id`: `number`
- Responde: `{ id: number; estadoFacturaInternet: 'PENDIENTE' | 'PARCIAL' | 'VENCIDA' | 'PAGADA' | 'ANULADA'; montoPago: number; saldoPendiente: number; totalPagado: number; detalleFactura: null | string; creadoEn: string; actualizadoEn: string; fechaPagoEsperada: null | string; fechaPagada: null | string; cliente: { id: number; nombre: string; apellidos: null | string; estadoCliente: string } }`
