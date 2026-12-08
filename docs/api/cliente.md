# cliente

## `ClienteRedController`

Código: `src/modules/cliente/presentation/http/cliente-red.controller.ts`

### PATCH /customer-network-config/update-ip-mk

- Acceso: cualquier sesión
- Body `ActualizarIpClienteDto`:
    - `clienteId`: `number` — IsInt, IsPositive
    - `direccionIp`: `string` — IsString, IsNotEmpty, MaxLength(64)
    - `gateway`: `string` — IsString, IsNotEmpty, MaxLength(64)
    - `mascara`: `string` — IsString, IsNotEmpty, MaxLength(64)
- Responde: `{ id: number; clienteId: number; direccionIp: null | string; gateway: null | string; mascara: null | string }`

## `ClienteController`

Código: `src/modules/cliente/presentation/http/cliente.controller.ts`

### GET /internet-customer/customer-to-table

- Acceso: cualquier sesión
- Query `ListarClientesQueryDto`:
    - `zonaId?`: `number` — IsInt, Min(1)
    - `municipioId?`: `number` — IsInt, Min(1)
    - `departamentoId?`: `number` — IsInt, Min(1)
    - `sectorId?`: `number` — IsInt, Min(1)
    - `estado?`: `string` — IsIn(ESTADOS_CLIENTE_FILTRABLES)
    - `estadoCobranza?`: `'AL_DIA' | 'PAGO_PENDIENTE' | 'ATRASADO' | 'MOROSO'` — IsEnum(EstadoCobranzaCliente)
    - `servicioInternetId?`: `number` — IsInt, Min(1)
    - `routerId?`: `number` — IsInt, Min(1)
    - `asesorId?`: `number` — IsInt, Min(1)
    - `conSaldo?`: `boolean` — ComoBooleano, IsBoolean
    - `excluidoCorte?`: `boolean` — ComoBooleano, IsBoolean
    - `pppoe?`: `'CON_CUENTA' | 'SIN_CUENTA'` — IsIn(CUENTA_PPPOE_FILTRO)
    - `page?`: `number` — IsInt, Min(1)
    - `limit?`: `number` — IsInt, Min(1), Max(LIMITE_MAXIMO)
    - `search?`: `string` — Recortar, IsString, MaxLength(255)
    - `sortDir?`: `'asc' | 'desc'` — IsIn(['asc', 'desc'])
- Responde: `{ data: ({ id: number; nombreCompleto: string; estadoCliente: string; estadoCobranza: string; telefono: null | string; dpi: null | string; direccion: null | string; creadoEn: string; actualizadoEn: string; departamento: null | { id: number; nombre: string }; municipio: null | { id: number; nombre: string }; sector: null | { id: number; nombre: string }; facturacionZona: null | { id: number; nombre: string; diaPago: number; diaGeneracionFactura: number; diaCorte: null | number; corte: { modo: string; facturasVencidas: null | number; diasGracia: null | number } }; direccionIp: null | string; asesor: null | { id: number; nombre: string }; router: null | { id: number; nombre: string }; excluidoDelCorte: boolean; cuentaPppoe: null | { usuario: string; estado: string }; saldoPendiente: number; facturasPendientes: number; servicioInternet: null | { id: number; nombre: string; velocidad: null | string; precio: number; estado: string }; clasificacionCredito: { puntualidadPct: number; promedioAtraso: number; medianaAtraso: number; rachaActual: number; score: number; clasificacion: string } })[]; meta: { total: number; page: number; limit: number; totalPages: number }; resumen: { activos: number; pagoPendiente: number; atrasados: number; morosos: number } }`

### GET /internet-customer/get-customers-ruta

- Acceso: cualquier sesión
- Query `ListarClientesRutaQueryDto`:
    - `estado?`: `string` — IsIn(ESTADOS_CLIENTE_FILTRABLES)
    - `estadoCobranza?`: `'AL_DIA' | 'PAGO_PENDIENTE' | 'ATRASADO' | 'MOROSO'` — IsEnum(EstadoCobranzaCliente)
    - `zonaIds?`: `number[]` — ComoNumeros, IsInt, Min(1)
    - `sectorIds?`: `number[]` — ComoNumeros, IsInt, Min(1)
    - `sortBy?`: `'nombre' | 'saldo'` — IsIn(['nombre', 'saldo'])
    - `page?`: `number` — IsInt, Min(1)
    - `limit?`: `number` — IsInt, Min(1), Max(LIMITE_MAXIMO)
    - `search?`: `string` — Recortar, IsString, MaxLength(255)
    - `sortDir?`: `'asc' | 'desc'` — IsIn(['asc', 'desc'])
- Responde: `{ data: ({ id: number; nombre: string; apellidos: null | string; telefono: null | string; direccion: null | string; estadoCliente: string; estadoCobranza: string; saldoPendiente: number; facturacionZona: null | { id: number; nombre: string }; sector: null | { id: number; nombre: string }; municipio: null | { id: number; nombre: string }; facturasPendientes: number; facturas: ({ id: number; montoFactura: number; fechaPagoEsperada: null | string })[] })[]; meta: { total: number; page: number; limit: number; totalPages: number } }`

### GET /internet-customer/whatsapp-campaing

- Acceso: Roles: ROLES_OFICINA
- Query `ListarClientesCampaniaQueryDto`:
    - `nombre?`: `string` — Recortar, IsString, MaxLength(255)
    - `zonaId?`: `number` — IsInt, Min(1)
    - `sectorId?`: `number` — IsInt, Min(1)
    - `municipioId?`: `number` — IsInt, Min(1)
    - `departamentoId?`: `number` — IsInt, Min(1)
    - `estado?`: `string` — IsIn(ESTADOS_CLIENTE_FILTRABLES)
    - `estadoCobranza?`: `'AL_DIA' | 'PAGO_PENDIENTE' | 'ATRASADO' | 'MOROSO'` — IsEnum(EstadoCobranzaCliente)
    - `facturasPendientes?`: `number` — IsInt, Min(0)
- Responde: `({ id: number; nombre: string; facturasPendientes: number; estadoCliente: string; estadoCobranza: string; telefono: null | string; telefonoReferencia: null | string })[]`

### GET /internet-customer/get-customers-to-ticket

- Acceso: cualquier sesión
- Responde: `{ id: number; nombre: string }[]`

### GET /internet-customer/get-customer-details/:id

- Acceso: cualquier sesión
- Ruta `id`: `number`
- Responde: `{ id: number; nombre: string; apellidos: string; telefono: null | string; direccion: null | string; dpi: null | string; observaciones: null | string; contactoReferenciaNombre: null | string; contactoReferenciaTelefono: null | string; contactos: ({ id: number; clienteId: number; nombre: string; telefono: string; relacion: 'FAMILIAR' | 'CONYUGE' | 'TRABAJO' | 'VECINO' | 'PAGADOR' | 'OTRO'; whatsapp: boolean; nota: null | string; creadoEn: string; actualizadoEn: string })[]; estadoCliente: string; estadoCobranza: string; estadoServicioMikrotik: string; servicioEstado: boolean; contrasenaWifi: null | string; ssidRouter: null | string; fechaInstalacion: null | string; creadoEn: string; actualizadoEn: string; eliminadoEn: null | string; exclusionCorte: { excluido: boolean; motivo: null | string; excluidoPorId: null | number; excluidoEn: null | string }; imagenes: { id: number; categoria: string; cdnUrl: string; descripcion: string; estado: string; etiqueta: string; titulo: string; customerId: number }[]; asesor: null | { id: number; nombre: string }; servicio: null | { id: number; nombre: string; precio: number; velocidad: null | string }; municipio: null | { id: number; nombre: string }; departamento: null | { id: number; nombre: string }; sector: null | { id: number; nombre: string }; empresa: null | { id: number; nombre: string }; mikrotik: null | { id: number; nombre: string }; cuentaPppoe: null | { usuario: string; estado: string }; IP: null | { id: number; direccion: null | string; mascara: null | string; gateway: null | string }; ubicacion: null | { id: number; latitud: null | number; longitud: null | number }; facturacionZona: null | { id: number; nombre: string; creadoEn: string; actualizadoEn: string; enviarRecordatorio: boolean; diaPago: null | number; diaGeneracio…`

### GET /internet-customer/get-customer-to-edit/:id

- Acceso: cualquier sesión
- Ruta `id`: `number`
- Responde: `{ id: number; nombre: string; apellidos: null | string; telefono: null | string; direccion: null | string; dpi: null | string; enviarRecordatorio: boolean; observaciones: null | string; contactoReferenciaNombre: null | string; contactoReferenciaTelefono: null | string; contactos: ({ id: number; clienteId: number; nombre: string; telefono: string; relacion: 'FAMILIAR' | 'CONYUGE' | 'TRABAJO' | 'VECINO' | 'PAGADOR' | 'OTRO'; whatsapp: boolean; nota: null | string; creadoEn: string; actualizadoEn: string })[]; estado: string; estadoCobranza: string; coordenadas: string[]; ip: string; gateway: string; mascara: string; contrasenaWifi: null | string; ssidRouter: null | string; fechaInstalacion: null | string; departamento: null | { id: number; nombre: string }; municipio: null | { id: number; nombre: string }; imagenes: { id: number; categoria: string; cdnUrl: string; descripcion: string; estado: string; etiqueta: string; titulo: string; customerId: number }[]; servicios: { id: number; nombre: string }[]; zonaFacturacion: null | { id: number; nombre: string }; sector: null | { id: number; nombre: string }; servicioWifi: null | { id: number; nombre: string; velocidad: null | string }; contrato: null | { idContrato: string; fechaFirma: null | string; archivoContrato: null | string; observaciones: null | string }; mikrotik: null | { id: number; nombre: string } }`

### POST /internet-customer/create-new-customer

- Acceso: cualquier sesión
- Body `CrearClienteDto`:
    - `nombre`: `string` — IsString, IsNotEmpty
    - `apellidos?`: `string` — IsString
    - `estado?`: `'ACTIVO' | 'PENDIENTE_ACTIVO' | 'EN_INSTALACION'` — IsIn(ESTADOS_DE_ALTA)
    - `ip`: `string` — IsString
    - `gateway?`: `string` — IsString
    - `mascara?`: `string` — IsString
    - `telefono?`: `string` — IsString
    - `direccion?`: `string` — IsString
    - `dpi?`: `string` — IsString
    - `observaciones?`: `string` — IsString
    - `contactoReferenciaNombre?`: `string` — IsString
    - `contactoReferenciaTelefono?`: `string` — IsString
    - `contactos?`: `({ nombre: string; telefono: string; relacion?: 'FAMILIAR' | 'CONYUGE' | 'TRABAJO' | 'VECINO' | 'PAGADOR' | 'OTRO'; whatsapp?: boolean; nota?: string })[]` — IsArray, ArrayMaxSize(MAX_CONTACTOS_CLIENTE), ValidateNested
    - `contrasenaWifi?`: `string` — IsString
    - `ssidRouter?`: `string` — IsString
    - `fechaInstalacion?`: `null | ISO` — IsDate
    - `zonaFacturacionId`: `number` — IsInt
    - `servicioWifiId`: `number` — IsInt
    - `municipioId`: `number` — IsInt
    - `departamentoId`: `number` — IsInt
    - `sectorId?`: `number` — IsInt
    - `asesorId?`: `number` — IsInt
    - `mkSelected?`: `number` — IsInt
    - `servicesIds`: `number[]` — IsArray, IsInt
    - `coordenadas?`: `string[]` — IsArray, IsString
    - `idContrato?`: `string` — IsString
    - `fechaFirma?`: `string` — transforma, IsDateString
    - `archivoContrato?`: `string` — IsString
    - `observacionesContrato?`: `string` — IsString
- Responde: `{ id: number; nombre: string; apellidos: null | string; estadoCliente: 'ACTIVO' | 'SUSPENDIDO' | 'DESINSTALADO' | 'PENDIENTE_ACTIVO' | 'EN_INSTALACION' | 'PAGO_PENDIENTE' | 'ATRASADO' | 'MOROSO'; estadoCobranza: 'AL_DIA' | 'PAGO_PENDIENTE' | 'ATRASADO' | 'MOROSO'; actualizadoEn: string }`

### PATCH /internet-customer/update-customer/:id

- Acceso: cualquier sesión
- Ruta `id`: `number`
- Body `ActualizarClienteDto`:
    - `nombre`: `string` — IsString, IsNotEmpty
    - `estado?`: `'ACTIVO' | 'SUSPENDIDO' | 'DESINSTALADO' | 'PENDIENTE_ACTIVO' | 'EN_INSTALACION' | 'PAGO_PENDIENTE' | 'ATRASADO' | 'MOROSO'` — IsIn(ESTADOS)
    - `enviarRecordatorio?`: `boolean` — IsBoolean
    - `mikrotikRouterId?`: `null | number` — IsInt
    - `observaciones?`: `string` — IsString
    - `apellidos?`: `string` — IsString
    - `dpi?`: `string` — IsString
    - `telefono?`: `string` — IsString
    - `direccion?`: `string` — IsString
    - `contactoReferenciaNombre?`: `string` — IsString
    - `contactoReferenciaTelefono?`: `string` — IsString
    - `contrasenaWifi?`: `string` — IsString
    - `ssidRouter?`: `string` — IsString
    - `fechaInstalacion?`: `null | ISO` — IsDate
    - `asesorId?`: `number` — IsInt
    - `sectorId?`: `number` — IsInt
    - `municipioId?`: `number` — IsInt
    - `departamentoId?`: `number` — IsInt
    - `contactos?`: `({ nombre: string; telefono: string; relacion?: 'FAMILIAR' | 'CONYUGE' | 'TRABAJO' | 'VECINO' | 'PAGADOR' | 'OTRO'; whatsapp?: boolean; nota?: string })[]` — IsArray, ArrayMaxSize(MAX_CONTACTOS_CLIENTE), ValidateNested
    - `zonaFacturacionId?`: `number` — IsInt
    - `servicioWifiId?`: `number` — IsInt
    - `servicesIds?`: `number[]` — IsArray, IsInt
    - `coordenadas?`: `string[]` — IsArray, IsString
    - `idContrato?`: `string` — IsString
    - `fechaFirma?`: `string` — transforma, IsDateString
    - `archivoContrato?`: `string` — IsString
    - `observacionesContrato?`: `string` — IsString
- Responde: `{ id: number; nombre: string; apellidos: null | string; estadoCliente: 'ACTIVO' | 'SUSPENDIDO' | 'DESINSTALADO' | 'PENDIENTE_ACTIVO' | 'EN_INSTALACION' | 'PAGO_PENDIENTE' | 'ATRASADO' | 'MOROSO'; estadoCobranza: 'AL_DIA' | 'PAGO_PENDIENTE' | 'ATRASADO' | 'MOROSO'; actualizadoEn: string }`

### DELETE /internet-customer/delete-one-customer/:id

- Acceso: cualquier sesión
- Ruta `id`: `number`
- Body `EliminarClienteDto`:
    - `motivo?`: `string` — IsString, MaxLength(200)
    - `comentario?`: `string` — IsString, MaxLength(1000)
- Responde: `{ clienteId: number; eliminadoEn: string }`

### GET /internet-customer/:id/historial-estado

- Acceso: Roles: ROLES_SIN_TECNICO
- Ruta `id`: `number`
- Query `ListarHistorialEstadoClienteQueryDto`:
    - `tipos?`: `('CAMBIO_ESTADO' | 'DESINSTALACION' | 'REINSTALACION' | 'SOFT_DELETE' | 'RESTAURACION' | 'WHATSAPP_ACTIVADO' | 'WHATSAPP_DESACTIVADO' | 'OTRO' | 'EXCLUSION_CORTE' | 'FIN_EXCLUSION_CORTE')[]` — ComoArreglo, IsEnum(TipoCambioCliente)
    - `page?`: `number` — IsInt, Min(1)
    - `limit?`: `number` — IsInt, Min(1), Max(LIMITE_MAXIMO)
    - `search?`: `string` — Recortar, IsString, MaxLength(255)
    - `sortDir?`: `'asc' | 'desc'` — IsIn(['asc', 'desc'])
- Responde: `{ data: ({ id: number; tipoCambio: 'CAMBIO_ESTADO' | 'DESINSTALACION' | 'REINSTALACION' | 'SOFT_DELETE' | 'RESTAURACION' | 'WHATSAPP_ACTIVADO' | 'WHATSAPP_DESACTIVADO' | 'OTRO' | 'EXCLUSION_CORTE' | 'FIN_EXCLUSION_CORTE'; estadoAnterior: null | string; estadoNuevo: null | string; eliminadoAnterior: null | boolean; eliminadoNuevo: null | boolean; whatsappActivoAnterior: null | boolean; whatsappActivoNuevo: null | boolean; motivo: null | string; descripcion: null | string; cambiadoPor: null | { id: number; nombre: string }; creadoEn: string })[]; meta: { total: number; page: number; limit: number; totalPages: number } }`

### POST /internet-customer/:id/exclusion-corte

- Acceso: Roles: ROLES_SIN_TECNICO
- Código: 200
- Ruta `id`: `number`
- Body `ExcluirClienteCorteDto`:
    - `motivo`: `string` — Recortar, IsString, MinLength(5), MaxLength(500)
- Responde: `{ clienteId: number; excluido: boolean; motivo: null | string; excluidoPorId: null | number; excluidoEn: null | string }`

### DELETE /internet-customer/:id/exclusion-corte

- Acceso: Roles: ROLES_SIN_TECNICO
- Ruta `id`: `number`
- Responde: `{ clienteId: number; excluido: boolean; motivo: null | string; excluidoPorId: null | number; excluidoEn: null | string }`

### GET /internet-customer/:id/contactos

- Acceso: Roles: ROLES_SIN_TECNICO
- Ruta `id`: `number`
- Responde: `({ id: number; clienteId: number; nombre: string; telefono: string; relacion: 'FAMILIAR' | 'CONYUGE' | 'TRABAJO' | 'VECINO' | 'PAGADOR' | 'OTRO'; whatsapp: boolean; nota: null | string; creadoEn: string; actualizadoEn: string })[]`

### POST /internet-customer/:id/contactos

- Acceso: Roles: ROLES_SIN_TECNICO
- Ruta `id`: `number`
- Body `CrearContactoClienteDto`:
    - `nombre`: `string` — IsString, IsNotEmpty, MaxLength(120)
    - `telefono`: `string` — IsString, IsNotEmpty, MaxLength(20)
    - `relacion?`: `'FAMILIAR' | 'CONYUGE' | 'TRABAJO' | 'VECINO' | 'PAGADOR' | 'OTRO'` — IsEnum(RelacionContactoCliente)
    - `whatsapp?`: `boolean` — IsBoolean
    - `nota?`: `string` — IsString, MaxLength(200)
- Responde: `{ id: number; clienteId: number; nombre: string; telefono: string; relacion: 'FAMILIAR' | 'CONYUGE' | 'TRABAJO' | 'VECINO' | 'PAGADOR' | 'OTRO'; whatsapp: boolean; nota: null | string; creadoEn: string; actualizadoEn: string }`

### PATCH /internet-customer/:id/contactos/:contactoId

- Acceso: Roles: ROLES_SIN_TECNICO
- Ruta `id`: `number`
- Ruta `contactoId`: `number`
- Body `ActualizarContactoClienteDto`:
    - `nombre?`: `string` — IsString, IsNotEmpty, MaxLength(120)
    - `telefono?`: `string` — IsString, IsNotEmpty, MaxLength(20)
    - `relacion?`: `'FAMILIAR' | 'CONYUGE' | 'TRABAJO' | 'VECINO' | 'PAGADOR' | 'OTRO'` — IsEnum(RelacionContactoCliente)
    - `whatsapp?`: `boolean` — IsBoolean
    - `nota?`: `null | string` — IsString, MaxLength(200)
- Responde: `{ id: number; clienteId: number; nombre: string; telefono: string; relacion: 'FAMILIAR' | 'CONYUGE' | 'TRABAJO' | 'VECINO' | 'PAGADOR' | 'OTRO'; whatsapp: boolean; nota: null | string; creadoEn: string; actualizadoEn: string }`

### DELETE /internet-customer/:id/contactos/:contactoId

- Acceso: Roles: ROLES_SIN_TECNICO
- Código: 204
- Ruta `id`: `number`
- Ruta `contactoId`: `number`
- Responde: `void`
