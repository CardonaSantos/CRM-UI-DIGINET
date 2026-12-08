# pppoe-cliente-cuenta

## `CuentaPppoeController`

Código: `src/modules/pppoe-cliente-cuenta/presentation/http/cuenta-pppoe.controller.ts`

### GET /pppoe-cuentas

- Acceso: Roles: ROLES_OFICINA
- Query `ListarCuentasPppoeQueryDto`:
    - `page?`: `number` — IsInt, IsPositive
    - `limit?`: `number` — IsInt, IsPositive, Max(100)
    - `search?`: `string` — IsString, MaxLength(255)
    - `clienteId?`: `number` — IsInt, IsPositive
    - `servicioInternetId?`: `number` — IsInt, IsPositive
    - `mikrotikRouterId?`: `number` — IsInt, IsPositive
    - `perfilHomologacionId?`: `number` — IsInt, IsPositive
    - `estadoCuenta?`: `'PENDIENTE_CREACION' | 'EN_INSTALACION' | 'PENDIENTE_ACTIVACION' | 'EN_ACTIVACION' | 'ACTIVA' | 'EN_SUSPENSION' | 'SUSPENDIDA' | 'EN_DESINSTALACION' | 'ELIMINADA' | 'CANCELADA' | 'ERROR'` — IsEnum(EstadoCuentaPppoe)
    - `estadoAcceso?`: `'PENDIENTE' | 'CONFIGURANDO' | 'ACTIVO' | 'SUSPENDIDO' | 'BAJA'` — IsEnum(EstadoAccesoInternet)
    - `origen?`: `'INSTALACION' | 'ALTA_MANUAL' | 'EXTERNA_ADOPTADA'` — IsEnum(OrigenCuentaPppoe)
- Responde: `{ data: ({ cuentaPppoeId: number; accesoInternetId: number; usuario: string; estadoCuenta: 'PENDIENTE_CREACION' | 'EN_INSTALACION' | 'PENDIENTE_ACTIVACION' | 'EN_ACTIVACION' | 'ACTIVA' | 'EN_SUSPENSION' | 'SUSPENDIDA' | 'EN_DESINSTALACION' | 'ELIMINADA' | 'CANCELADA' | 'ERROR'; estadoAcceso: 'PENDIENTE' | 'CONFIGURANDO' | 'ACTIVO' | 'SUSPENDIDO' | 'BAJA'; generadoEn: string; secretCreadoEn: null | string; activadoEn: null | string; suspendidoEn: null | string; ultimaSincronizacionEn: null | string; ultimoError: null | string; cliente: { id: number; nombre: string; apellidos: null | string; telefono: null | string; dpi: null | string }; servicioInternet: null | { id: number; nombre: string; velocidad: null | string; precio: null | number }; perfilHomologacion: { id: number; codigoPerfil: string }; router: { id: number; nombre: string }; origen: 'INSTALACION' | 'ALTA_MANUAL' | 'EXTERNA_ADOPTADA'; ultimaOperacion: null | { id: number; tipo: 'CREAR_SECRET' | 'ACTIVAR_SECRET' | 'SUSPENDER_SERVICIO' | 'ELIMINAR_SECRET'; estado: 'PENDIENTE' | 'AUTORIZADA' | 'EJECUTANDO' | 'EXITOSA' | 'PARCIAL' | 'FALLIDA' | 'CANCELADA'; creadoEn: string; finalizadoEn: null | string } })[]; meta: { total: number; page: number; limit: number; totalPages: number } }`

### GET /pppoe-cuentas/contadores

- Acceso: Roles: ROLES_OFICINA
- Query `ContarCuentasPppoeQueryDto`:
    - `search?`: `string` — IsString, MaxLength(255)
    - `servicioInternetId?`: `number` — IsInt, IsPositive
    - `mikrotikRouterId?`: `number` — IsInt, IsPositive
    - `clienteId?`: `number` — IsInt, IsPositive
    - `perfilHomologacionId?`: `number` — IsInt, IsPositive
    - `estadoAcceso?`: `'PENDIENTE' | 'CONFIGURANDO' | 'ACTIVO' | 'SUSPENDIDO' | 'BAJA'` — IsEnum(EstadoAccesoInternet)
    - `origen?`: `'INSTALACION' | 'ALTA_MANUAL' | 'EXTERNA_ADOPTADA'` — IsEnum(OrigenCuentaPppoe)
- Responde: `{ porEstado: { PENDIENTE_CREACION: number; EN_INSTALACION: number; PENDIENTE_ACTIVACION: number; EN_ACTIVACION: number; ACTIVA: number; EN_SUSPENSION: number; SUSPENDIDA: number; EN_DESINSTALACION: number; ELIMINADA: number; CANCELADA: number; ERROR: number }; total: number }`

### POST /pppoe-cuentas/:cuentaPppoeId/revelar-credenciales

- Acceso: Roles: ROLES_PPPOE
- Código: HttpStatus.OK
- Ruta `cuentaPppoeId`: `number`
- Responde: `{ cuentaPppoeId: number; usuario: string; contrasena: string }`

### GET /pppoe-cuentas/:cuentaPppoeId

- Acceso: Roles: ROLES_OFICINA
- Ruta `cuentaPppoeId`: `number`
- Responde: `{ cuentaPppoeId: number; empresaId: number; accesoInternetId: number; perfilHomologacionId: number; usuario: string; estadoCuenta: 'PENDIENTE_CREACION' | 'EN_INSTALACION' | 'PENDIENTE_ACTIVACION' | 'EN_ACTIVACION' | 'ACTIVA' | 'EN_SUSPENSION' | 'SUSPENDIDA' | 'EN_DESINSTALACION' | 'ELIMINADA' | 'CANCELADA' | 'ERROR'; generadoPorId: null | number; adoptadoPorId: null | number; generadoEn: string; adoptadoEn: null | string; secretCreadoEn: null | string; activadoEn: null | string; suspendidoEn: null | string; eliminadoEn: null | string; ultimaSincronizacionEn: null | string; ultimoError: null | string; actualizadoEn: string; generadoPor: null | { id: number; nombre: string; activo: boolean }; adoptadoPor: null | { id: number; nombre: string; activo: boolean }; cliente: { id: number; nombre: string; apellidos: null | string; telefono: null | string; dpi: null | string; direccion: null | string; estadoCliente: string; estadoCobranza: string }; accesoInternet: { id: number; tecnologia: string; metodoAutenticacion: string; estado: 'PENDIENTE' | 'CONFIGURANDO' | 'ACTIVO' | 'SUSPENDIDO' | 'BAJA'; activadoEn: null | string; suspendidoEn: null | string; dadoDeBajaEn: null | string; creadoEn: string; actualizadoEn: string }; servicioInternet: null | { id: number; nombre: string; velocidad: null | string; precio: number; estado: string }; perfilHomologacion: { id: number; mikrotikRouterId: number; servicioInternetId: number; codigoPerfil: string; activo: boolean }; router: { id: number; nombre: string; host: string; sshPort: number; descripcion: null | string; activo: boolean }; origen: 'INSTALACION' | 'ALTA_MANUAL' | 'EXTERNA_ADOPTADA'; instalaciones: ({ vinculoId: number; accion: string; vinculadoEn: string; instalacion: { id: number; tipo: string; estado: string; fechaProgramada…`
