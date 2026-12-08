# pppoe-automatizacion

## `PppoeOperacionAdminController`

Código: `src/modules/pppoe-automatizacion/presentation/http/pppoe-operacion-admin.controller.ts`

### GET /pppoe-operaciones

- Acceso: Roles: ROLES_PPPOE
- Query `ListarPppoeOperacionesQueryDto`:
    - `empresaId?`: `number` — IsInt, IsPositive
    - `page?`: `number` — IsInt, IsPositive
    - `limit?`: `number` — IsInt, IsPositive, Max(100)
    - `search?`: `string` — IsString, MaxLength(255)
    - `cuentaPppoeId?`: `number` — IsInt, IsPositive
    - `mikrotikRouterId?`: `number` — IsInt, IsPositive
    - `perfilHomologacionId?`: `number` — IsInt, IsPositive
    - `instalacionId?`: `number` — IsInt, IsPositive
    - `desinstalacionId?`: `number` — IsInt, IsPositive
    - `iniciadoPorId?`: `number` — IsInt, IsPositive
    - `reautenticadoPorId?`: `number` — IsInt, IsPositive
    - `reintentoDeId?`: `number` — IsInt, IsPositive
    - `tipos?`: `('CREAR_SECRET' | 'ACTIVAR_SECRET' | 'SUSPENDER_SERVICIO' | 'ELIMINAR_SECRET')[]` — transforma, IsArray, IsEnum(TipoOperacionPppoe)
    - `origenes?`: `('OPERADOR' | 'SISTEMA' | 'COBRANZA_AUTOMATICA')[]` — transforma, IsArray, IsEnum(OrigenOperacionPppoe)
    - `canales?`: `('SSH' | 'ROUTEROS_API' | 'MANUAL')[]` — transforma, IsArray, IsEnum(CanalOperacionPppoe)
    - `estados?`: `('PENDIENTE' | 'AUTORIZADA' | 'EJECUTANDO' | 'EXITOSA' | 'PARCIAL' | 'FALLIDA' | 'CANCELADA')[]` — transforma, IsArray, IsEnum(EstadoOperacionPppoe)
    - `requiereReautenticacion?`: `boolean` — transforma, IsBoolean
    - `numeroIntento?`: `number` — IsInt, IsPositive
    - `fechaDesde?`: `string` — IsDateString
    - `fechaHasta?`: `string` — IsDateString
    - `ordenPor?`: `'creadoEn' | 'iniciadoEn' | 'finalizadoEn' | 'numeroIntento'` — IsIn(['creadoEn', 'iniciadoEn', 'finalizadoEn', 'numeroIntento'])
    - `ordenDireccion?`: `'asc' | 'desc'` — IsIn(['asc', 'desc'])
- Responde: `{ data: ({ id: number; empresaId: number; cuentaPppoeId: number; mikrotikRouterId: number; perfilHomologacionId: null | number; instalacionId: null | number; desinstalacionId: null | number; reintentoDeId: null | number; numeroIntento: number; claveIdempotencia: string; tipo: 'CREAR_SECRET' | 'ACTIVAR_SECRET' | 'SUSPENDER_SERVICIO' | 'ELIMINAR_SECRET'; origen: 'OPERADOR' | 'SISTEMA' | 'COBRANZA_AUTOMATICA'; canal: 'SSH' | 'ROUTEROS_API' | 'MANUAL'; estado: 'PENDIENTE' | 'AUTORIZADA' | 'EJECUTANDO' | 'EXITOSA' | 'PARCIAL' | 'FALLIDA' | 'CANCELADA'; contextoEliminacion: null | 'DESINSTALACION' | 'BAJA_MANUAL' | 'CONTEXTO_INVALIDO'; iniciadoPorId: null | number; reautenticadoPorId: null | number; requiereReautenticacion: boolean; reautenticacionExitosa: null | boolean; reautenticadoEn: null | string; usuarioPppoeSnapshot: string; codigoPerfilSnapshot: null | string; routerHostSnapshot: null | string; routerPuertoSnapshot: null | number; motivo: null | string; resultado: null | json; errorCodigo: null | string; errorMensaje: null | string; iniciadoEn: null | string; finalizadoEn: null | string; canceladoEn: null | string; duracionMs: null | number; creadoEn: string; actualizadoEn: string; empresa: { id: number; nombre: string }; cuentaPppoe: { id: number; accesoInternetId: number; perfilHomologacionId: number; usuario: string; estado: 'PENDIENTE_CREACION' | 'EN_INSTALACION' | 'PENDIENTE_ACTIVACION' | 'EN_ACTIVACION' | 'ACTIVA' | 'EN_SUSPENSION' | 'SUSPENDIDA' | 'EN_DESINSTALACION' | 'ELIMINADA' | 'CANCELADA' | 'ERROR'; generadoEn: string; secretCreadoEn: null | string; activadoEn: null | string; suspendidoEn: null | string; eliminadoEn: null | string; ultimaSincronizacionEn: null | string; ultimoError: null | string; accesoInternet: { id: number; clienteId: number; servicio…`

### GET /pppoe-operaciones/contadores

- Acceso: Roles: ROLES_PPPOE
- Query `ContarPppoeOperacionesQueryDto`:
    - `instalacionId?`: `number` — IsInt, IsPositive
    - `search?`: `string` — IsString, MaxLength(255)
    - `empresaId?`: `number` — IsInt, IsPositive
    - `mikrotikRouterId?`: `number` — IsInt, IsPositive
    - `perfilHomologacionId?`: `number` — IsInt, IsPositive
    - `numeroIntento?`: `number` — IsInt, IsPositive
    - `cuentaPppoeId?`: `number` — IsInt, IsPositive
    - `desinstalacionId?`: `number` — IsInt, IsPositive
    - `iniciadoPorId?`: `number` — IsInt, IsPositive
    - `reautenticadoPorId?`: `number` — IsInt, IsPositive
    - `reintentoDeId?`: `number` — IsInt, IsPositive
    - `tipos?`: `('CREAR_SECRET' | 'ACTIVAR_SECRET' | 'SUSPENDER_SERVICIO' | 'ELIMINAR_SECRET')[]` — transforma, IsArray, IsEnum(TipoOperacionPppoe)
    - `origenes?`: `('OPERADOR' | 'SISTEMA' | 'COBRANZA_AUTOMATICA')[]` — transforma, IsArray, IsEnum(OrigenOperacionPppoe)
    - `canales?`: `('SSH' | 'ROUTEROS_API' | 'MANUAL')[]` — transforma, IsArray, IsEnum(CanalOperacionPppoe)
    - `requiereReautenticacion?`: `boolean` — transforma, IsBoolean
    - `fechaDesde?`: `string` — IsDateString
    - `fechaHasta?`: `string` — IsDateString
- Responde: `{ porEstado: { PENDIENTE: number; AUTORIZADA: number; EJECUTANDO: number; EXITOSA: number; PARCIAL: number; FALLIDA: number; CANCELADA: number }; total: number }`

### GET /pppoe-operaciones/:operacionId

- Acceso: Roles: ROLES_PPPOE
- Ruta `operacionId`: `number`
- Responde: `{ pasos: ({ id: number; operacionId: number; tipo: 'CONECTAR_ROUTER' | 'BUSCAR_SECRET' | 'AGREGAR_SECRET' | 'CONFIRMAR_SECRET' | 'HABILITAR_SECRET' | 'DESHABILITAR_SECRET' | 'REMOVER_SESION_ACTIVA' | 'ELIMINAR_SECRET'; orden: number; estado: 'PENDIENTE' | 'EJECUTANDO' | 'EXITOSO' | 'FALLIDO' | 'OMITIDO'; comandoSanitizado: null | string; respuestaSanitizada: null | string; errorCodigo: null | string; errorMensaje: null | string; iniciadoEn: null | string; finalizadoEn: null | string; duracionMs: null | number; creadoEn: string; actualizadoEn: string })[]; reintentos: ({ id: number; numeroIntento: number; estado: 'PENDIENTE' | 'AUTORIZADA' | 'EJECUTANDO' | 'EXITOSA' | 'PARCIAL' | 'FALLIDA' | 'CANCELADA'; errorCodigo: null | string; errorMensaje: null | string; iniciadoEn: null | string; finalizadoEn: null | string; creadoEn: string })[]; acciones: { reintentar: { habilitada: boolean; motivo: null | string; requiereContrasena: boolean }; recuperar: { habilitada: boolean; motivo: null | string }; cancelar: { habilitada: boolean; motivo: null | string } }; id: number; empresaId: number; cuentaPppoeId: number; mikrotikRouterId: number; perfilHomologacionId: null | number; instalacionId: null | number; desinstalacionId: null | number; reintentoDeId: null | number; numeroIntento: number; claveIdempotencia: string; tipo: 'CREAR_SECRET' | 'ACTIVAR_SECRET' | 'SUSPENDER_SERVICIO' | 'ELIMINAR_SECRET'; origen: 'OPERADOR' | 'SISTEMA' | 'COBRANZA_AUTOMATICA'; canal: 'SSH' | 'ROUTEROS_API' | 'MANUAL'; estado: 'PENDIENTE' | 'AUTORIZADA' | 'EJECUTANDO' | 'EXITOSA' | 'PARCIAL' | 'FALLIDA' | 'CANCELADA'; contextoEliminacion: null | 'DESINSTALACION' | 'BAJA_MANUAL' | 'CONTEXTO_INVALIDO'; iniciadoPorId: null | number; reautenticadoPorId: null | number; requiereReautenticacion: boolean; reaut…`

### POST /pppoe-operaciones/:operacionId/autorizar

- Acceso: OperacionSensible
- Código: HttpStatus.OK
- Ruta `operacionId`: `number`
- Body `AutorizarPppoeOperacionDto`:
    - `empresaId?`: `number` — IsInt, IsPositive
    - `password`: `string` — IsString, MinLength(1), MaxLength(512)
- Responde: `{ operacionId: number; cuentaPppoeId: number; tipo: 'CREAR_SECRET' | 'ACTIVAR_SECRET' | 'SUSPENDER_SERVICIO' | 'ELIMINAR_SECRET'; estadoOperacion: 'PENDIENTE' | 'AUTORIZADA' | 'EJECUTANDO' | 'EXITOSA' | 'PARCIAL' | 'FALLIDA' | 'CANCELADA'; estadoCuenta: null | 'PENDIENTE_CREACION' | 'EN_INSTALACION' | 'PENDIENTE_ACTIVACION' | 'EN_ACTIVACION' | 'ACTIVA' | 'EN_SUSPENSION' | 'SUSPENDIDA' | 'EN_DESINSTALACION' | 'ELIMINADA' | 'CANCELADA' | 'ERROR'; numeroIntento: number; reintentable: boolean; resultado: null | json; errorCodigo: null | string; errorMensaje: null | string }`

### POST /pppoe-operaciones/:operacionId/reintentar

- Acceso: OperacionSensible
- Código: HttpStatus.OK
- Ruta `operacionId`: `number`
- Body `ReintentarPppoeOperacionDto`:
    - `claveIdempotencia`: `string` — IsString, MinLength(1), MaxLength(200)
    - `motivo?`: `string` — IsString, MaxLength(2_000)
    - `contrasenaActual?`: `string` — IsString, IsNotEmpty, MaxLength(512)
- Responde: `{ operacionId: number; cuentaPppoeId: number; tipo: 'CREAR_SECRET' | 'ACTIVAR_SECRET' | 'SUSPENDER_SERVICIO' | 'ELIMINAR_SECRET'; estadoOperacion: 'PENDIENTE' | 'AUTORIZADA' | 'EJECUTANDO' | 'EXITOSA' | 'PARCIAL' | 'FALLIDA' | 'CANCELADA'; estadoCuenta: null | 'PENDIENTE_CREACION' | 'EN_INSTALACION' | 'PENDIENTE_ACTIVACION' | 'EN_ACTIVACION' | 'ACTIVA' | 'EN_SUSPENSION' | 'SUSPENDIDA' | 'EN_DESINSTALACION' | 'ELIMINADA' | 'CANCELADA' | 'ERROR'; numeroIntento: number; reintentable: boolean; resultado: null | json; errorCodigo: null | string; errorMensaje: null | string }`

### POST /pppoe-operaciones/:operacionId/recuperar

- Acceso: Roles: ROLES_PPPOE
- Código: HttpStatus.OK
- Ruta `operacionId`: `number`
- Body `RecuperarPppoeOperacionDto`:
    - `empresaId?`: `number` — IsInt, IsPositive
    - `confirmarAbandono`: `boolean` — IsBoolean, Equals(true)
    - `fecha?`: `string` — IsDateString
- Responde: `{ operacionId: number; cuentaPppoeId: number; tipo: 'CREAR_SECRET' | 'ACTIVAR_SECRET' | 'SUSPENDER_SERVICIO' | 'ELIMINAR_SECRET'; estadoOperacion: 'PENDIENTE' | 'AUTORIZADA' | 'EJECUTANDO' | 'EXITOSA' | 'PARCIAL' | 'FALLIDA' | 'CANCELADA'; estadoCuenta: null | 'PENDIENTE_CREACION' | 'EN_INSTALACION' | 'PENDIENTE_ACTIVACION' | 'EN_ACTIVACION' | 'ACTIVA' | 'EN_SUSPENSION' | 'SUSPENDIDA' | 'EN_DESINSTALACION' | 'ELIMINADA' | 'CANCELADA' | 'ERROR'; numeroIntento: number; reintentable: boolean; resultado: null | json; errorCodigo: null | string; errorMensaje: null | string }`

### POST /pppoe-operaciones/:operacionId/cancelar

- Acceso: Roles: ROLES_PPPOE
- Código: HttpStatus.OK
- Ruta `operacionId`: `number`
- Body `CancelarPppoeOperacionDto`:
    - `empresaId?`: `number` — IsInt, IsPositive
    - `motivo`: `string` — IsString, MinLength(1), MaxLength(2_000)
- Responde: `{ pasos: ({ id: number; operacionId: number; tipo: 'CONECTAR_ROUTER' | 'BUSCAR_SECRET' | 'AGREGAR_SECRET' | 'CONFIRMAR_SECRET' | 'HABILITAR_SECRET' | 'DESHABILITAR_SECRET' | 'REMOVER_SESION_ACTIVA' | 'ELIMINAR_SECRET'; orden: number; estado: 'PENDIENTE' | 'EJECUTANDO' | 'EXITOSO' | 'FALLIDO' | 'OMITIDO'; comandoSanitizado: null | string; respuestaSanitizada: null | string; errorCodigo: null | string; errorMensaje: null | string; iniciadoEn: null | string; finalizadoEn: null | string; duracionMs: null | number; creadoEn: string; actualizadoEn: string })[]; reintentos: ({ id: number; numeroIntento: number; estado: 'PENDIENTE' | 'AUTORIZADA' | 'EJECUTANDO' | 'EXITOSA' | 'PARCIAL' | 'FALLIDA' | 'CANCELADA'; errorCodigo: null | string; errorMensaje: null | string; iniciadoEn: null | string; finalizadoEn: null | string; creadoEn: string })[]; acciones: { reintentar: { habilitada: boolean; motivo: null | string; requiereContrasena: boolean }; recuperar: { habilitada: boolean; motivo: null | string }; cancelar: { habilitada: boolean; motivo: null | string } }; id: number; empresaId: number; cuentaPppoeId: number; mikrotikRouterId: number; perfilHomologacionId: null | number; instalacionId: null | number; desinstalacionId: null | number; reintentoDeId: null | number; numeroIntento: number; claveIdempotencia: string; tipo: 'CREAR_SECRET' | 'ACTIVAR_SECRET' | 'SUSPENDER_SERVICIO' | 'ELIMINAR_SECRET'; origen: 'OPERADOR' | 'SISTEMA' | 'COBRANZA_AUTOMATICA'; canal: 'SSH' | 'ROUTEROS_API' | 'MANUAL'; estado: 'PENDIENTE' | 'AUTORIZADA' | 'EJECUTANDO' | 'EXITOSA' | 'PARCIAL' | 'FALLIDA' | 'CANCELADA'; contextoEliminacion: null | 'DESINSTALACION' | 'BAJA_MANUAL' | 'CONTEXTO_INVALIDO'; iniciadoPorId: null | number; reautenticadoPorId: null | number; requiereReautenticacion: boolean; reaut…`

## `PppoeCuentaAccionesController`

Código: `src/modules/pppoe-automatizacion/presentation/http/pppoe-cuenta-acciones.controller.ts`

### POST /pppoe-cuentas/:cuentaPppoeId/suspender

- Acceso: Roles: ROLES_PPPOE · OperacionSensible
- Código: HttpStatus.OK
- Ruta `cuentaPppoeId`: `number`
- Body `SuspenderPppoeManualDto`:
    - `claveIdempotencia`: `string` — IsString, MinLength(8), MaxLength(200)
    - `contrasenaActual`: `string` — IsString, IsNotEmpty, MaxLength(512)
    - `motivo`: `string` — IsString, MinLength(5), MaxLength(500)
- Responde: `{ operacionId: number; cuentaPppoeId: number; tipo: 'CREAR_SECRET' | 'ACTIVAR_SECRET' | 'SUSPENDER_SERVICIO' | 'ELIMINAR_SECRET'; estadoOperacion: 'PENDIENTE' | 'AUTORIZADA' | 'EJECUTANDO' | 'EXITOSA' | 'PARCIAL' | 'FALLIDA' | 'CANCELADA'; estadoCuenta: null | 'PENDIENTE_CREACION' | 'EN_INSTALACION' | 'PENDIENTE_ACTIVACION' | 'EN_ACTIVACION' | 'ACTIVA' | 'EN_SUSPENSION' | 'SUSPENDIDA' | 'EN_DESINSTALACION' | 'ELIMINADA' | 'CANCELADA' | 'ERROR'; numeroIntento: number; reintentable: boolean; resultado: null | json; errorCodigo: null | string; errorMensaje: null | string }`

### POST /pppoe-cuentas/:cuentaPppoeId/reactivar

- Acceso: Roles: ROLES_PPPOE · OperacionSensible
- Código: HttpStatus.OK
- Ruta `cuentaPppoeId`: `number`
- Body `ReactivarPppoeManualDto`:
    - `claveIdempotencia`: `string` — IsString, MinLength(1), MaxLength(200)
    - `contrasenaActual`: `string` — IsString, IsNotEmpty, MaxLength(512)
    - `motivo`: `string` — IsString, MinLength(5), MaxLength(2_000)
- Responde: `{ operacionId: number; cuentaPppoeId: number; tipo: 'CREAR_SECRET' | 'ACTIVAR_SECRET' | 'SUSPENDER_SERVICIO' | 'ELIMINAR_SECRET'; estadoOperacion: 'PENDIENTE' | 'AUTORIZADA' | 'EJECUTANDO' | 'EXITOSA' | 'PARCIAL' | 'FALLIDA' | 'CANCELADA'; estadoCuenta: null | 'PENDIENTE_CREACION' | 'EN_INSTALACION' | 'PENDIENTE_ACTIVACION' | 'EN_ACTIVACION' | 'ACTIVA' | 'EN_SUSPENSION' | 'SUSPENDIDA' | 'EN_DESINSTALACION' | 'ELIMINADA' | 'CANCELADA' | 'ERROR'; numeroIntento: number; reintentable: boolean; resultado: null | json; errorCodigo: null | string; errorMensaje: null | string }`

### POST /pppoe-cuentas/:cuentaPppoeId/dar-de-baja

- Acceso: Roles: ROLES_PPPOE · OperacionSensible
- Código: HttpStatus.OK
- Ruta `cuentaPppoeId`: `number`
- Body `DarDeBajaPppoeManualDto`:
    - `contrasenaActual`: `string` — IsString, IsNotEmpty, MaxLength(512)
    - `motivo`: `string` — IsString, MinLength(5), MaxLength(500)
- Responde: `{ operacionId: number; cuentaPppoeId: number; tipo: 'CREAR_SECRET' | 'ACTIVAR_SECRET' | 'SUSPENDER_SERVICIO' | 'ELIMINAR_SECRET'; estadoOperacion: 'PENDIENTE' | 'AUTORIZADA' | 'EJECUTANDO' | 'EXITOSA' | 'PARCIAL' | 'FALLIDA' | 'CANCELADA'; estadoCuenta: null | 'PENDIENTE_CREACION' | 'EN_INSTALACION' | 'PENDIENTE_ACTIVACION' | 'EN_ACTIVACION' | 'ACTIVA' | 'EN_SUSPENSION' | 'SUSPENDIDA' | 'EN_DESINSTALACION' | 'ELIMINADA' | 'CANCELADA' | 'ERROR'; numeroIntento: number; reintentable: boolean; resultado: null | json; errorCodigo: null | string; errorMensaje: null | string }`

## `PppoeCuentaProvisionamientoController`

Código: `src/modules/pppoe-automatizacion/presentation/http/pppoe-cuenta-provisionamiento.controller.ts`

### POST /pppoe-cuentas/prealta

- Acceso: Roles: ROLES_PPPOE
- Código: HttpStatus.OK
- Body `CrearPrealtaPppoeClienteManualDto`:
    - `clienteId`: `number` — IsInt, Min(1)
    - `servicioInternetId`: `number` — IsInt, Min(1)
    - `mikrotikRouterId`: `number` — IsInt, Min(1)
- Responde: `{ cuentaPppoeId: number; empresaId: number; accesoInternetId: number; perfilHomologacionId: number; usuario: string; estado: 'PENDIENTE_CREACION' | 'EN_INSTALACION' | 'PENDIENTE_ACTIVACION' | 'EN_ACTIVACION' | 'ACTIVA' | 'EN_SUSPENSION' | 'SUSPENDIDA' | 'EN_DESINSTALACION' | 'ELIMINADA' | 'CANCELADA' | 'ERROR'; generadoEn: string; creada: boolean }`

### POST /pppoe-cuentas/:cuentaPppoeId/provisionar

- Acceso: Roles: ROLES_PPPOE · OperacionSensible
- Código: HttpStatus.OK
- Ruta `cuentaPppoeId`: `number`
- Body `ProvisionarPppoeClienteManualDto`:
    - `contrasenaActual`: `string` — IsString, IsNotEmpty, MaxLength(512)
    - `motivo?`: `string` — IsString, MaxLength(2_000)
- Responde: `{ cuentaPppoeId: number; completada: boolean; estadoCuenta: null | 'PENDIENTE_CREACION' | 'EN_INSTALACION' | 'PENDIENTE_ACTIVACION' | 'EN_ACTIVACION' | 'ACTIVA' | 'EN_SUSPENSION' | 'SUSPENDIDA' | 'EN_DESINSTALACION' | 'ELIMINADA' | 'CANCELADA' | 'ERROR'; creacionSecret: null | { operacionId: number; cuentaPppoeId: number; tipo: 'CREAR_SECRET' | 'ACTIVAR_SECRET' | 'SUSPENDER_SERVICIO' | 'ELIMINAR_SECRET'; estadoOperacion: 'PENDIENTE' | 'AUTORIZADA' | 'EJECUTANDO' | 'EXITOSA' | 'PARCIAL' | 'FALLIDA' | 'CANCELADA'; estadoCuenta: null | 'PENDIENTE_CREACION' | 'EN_INSTALACION' | 'PENDIENTE_ACTIVACION' | 'EN_ACTIVACION' | 'ACTIVA' | 'EN_SUSPENSION' | 'SUSPENDIDA' | 'EN_DESINSTALACION' | 'ELIMINADA' | 'CANCELADA' | 'ERROR'; numeroIntento: number; reintentable: boolean; resultado: null | json; errorCodigo: null | string; errorMensaje: null | string }; activacion: null | { operacionId: number; cuentaPppoeId: number; tipo: 'CREAR_SECRET' | 'ACTIVAR_SECRET' | 'SUSPENDER_SERVICIO' | 'ELIMINAR_SECRET'; estadoOperacion: 'PENDIENTE' | 'AUTORIZADA' | 'EJECUTANDO' | 'EXITOSA' | 'PARCIAL' | 'FALLIDA' | 'CANCELADA'; estadoCuenta: null | 'PENDIENTE_CREACION' | 'EN_INSTALACION' | 'PENDIENTE_ACTIVACION' | 'EN_ACTIVACION' | 'ACTIVA' | 'EN_SUSPENSION' | 'SUSPENDIDA' | 'EN_DESINSTALACION' | 'ELIMINADA' | 'CANCELADA' | 'ERROR'; numeroIntento: number; reintentable: boolean; resultado: null | json; errorCodigo: null | string; errorMensaje: null | string } }`

## `PppoeCuentaAdopcionController`

Código: `src/modules/pppoe-automatizacion/presentation/http/pppoe-cuenta-adopcion.controller.ts`

### POST /pppoe-cuentas/adopcion/verificar

- Acceso: Roles: ROLES_PPPOE
- Código: HttpStatus.OK
- Body `VerificarAdopcionPppoeDto`:
    - `clienteId`: `number` — IsInt, Min(1)
    - `perfilHomologacionId`: `number` — IsInt, Min(1)
    - `usuarioPppoe`: `string` — IsString, IsNotEmpty, MaxLength(128), Matches(/^\S+$/)
    - `passwordPppoe`: `string` — IsString, IsNotEmpty, MaxLength(512)
- Responde: `{ empresaId: number; clienteId: number; perfilHomologacionId: number; mikrotikRouterId: number; servicioInternetId: number; usuarioPppoe: string; encontrado: boolean; passwordCoincide: null | boolean; perfilEsperado: string; perfilEncontrado: null | string; perfilCoincide: null | boolean; servicioEncontrado: null | string; servicioCompatible: null | boolean; deshabilitado: null | boolean; estadoRemoto: null | 'ACTIVA' | 'SUSPENDIDA'; cumpleFormatoNova: null | boolean; puedeAdoptar: boolean; advertencias: string[] }`

### POST /pppoe-cuentas/adopcion

- Acceso: Roles: ROLES_PPPOE
- Código: HttpStatus.CREATED
- Body `AdoptarCuentaPppoeExistenteDto`:
    - `clienteId`: `number` — IsInt, Min(1)
    - `perfilHomologacionId`: `number` — IsInt, Min(1)
    - `usuarioPppoe`: `string` — IsString, IsNotEmpty, MaxLength(128), Matches(/^\S+$/)
    - `passwordPppoe`: `string` — IsString, IsNotEmpty, MaxLength(512)
- Responde: `{ empresaId: number; clienteId: number; accesoInternetId: number; cuentaPppoeId: number; perfilHomologacionId: number; mikrotikRouterId: number; servicioInternetId: number; usuarioPppoe: string; estadoCuenta: 'PENDIENTE_CREACION' | 'EN_INSTALACION' | 'PENDIENTE_ACTIVACION' | 'EN_ACTIVACION' | 'ACTIVA' | 'EN_SUSPENSION' | 'SUSPENDIDA' | 'EN_DESINSTALACION' | 'ELIMINADA' | 'CANCELADA' | 'ERROR'; estadoAcceso: 'PENDIENTE' | 'CONFIGURANDO' | 'ACTIVO' | 'SUSPENDIDO' | 'BAJA'; adoptadoPorId: number; adoptadoEn: string; auditoriaId: number; cumpleFormatoNova: boolean; advertencias: string[] }`
