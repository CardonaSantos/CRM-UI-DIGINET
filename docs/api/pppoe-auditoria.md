# pppoe-auditoria

## `PppoeAuditoriaInstalacionController`

Código: `src/modules/pppoe-auditoria/presentation/http/pppoe-auditoria-instalacion.controller.ts`

### GET /cliente-instalaciones/:instalacionId/auditoria-pppoe

- Acceso: Roles: ROLES_OFICINA
- Ruta `instalacionId`: `number`
- Query `ListarAuditoriaPppoeInstalacionQueryDto`:
    - `page?`: `number` — IsInt, Min(1)
    - `limit?`: `number` — IsInt, Min(1), Max(100)
    - `search?`: `string` — IsString, MaxLength(120)
    - `tipoOperacion?`: `'CREAR_SECRET' | 'ACTIVAR_SECRET' | 'SUSPENDER_SERVICIO' | 'ELIMINAR_SECRET'` — IsEnum(TipoOperacionPppoe)
    - `estadoOperacion?`: `'PENDIENTE' | 'AUTORIZADA' | 'EJECUTANDO' | 'EXITOSA' | 'PARCIAL' | 'FALLIDA' | 'CANCELADA'` — IsEnum(EstadoOperacionPppoe)
    - `accion?`: `'PERFIL_HOMOLOGADO' | 'PERFIL_ACTUALIZADO' | 'PERFIL_ACTIVADO' | 'PERFIL_DESACTIVADO' | 'PREALTA_CREADA' | 'PREALTA_CANCELADA' | 'CONTRASENA_GENERADA' | 'CREACION_AUTORIZADA' | 'CREACION_CANCELADA' | 'SECRET_CREADO' |…` — IsEnum(AccionAuditoriaPppoe)
    - `origen?`: `'OPERADOR' | 'SISTEMA' | 'COBRANZA_AUTOMATICA'` — IsEnum(OrigenOperacionPppoe)
    - `fechaDesde?`: `string` — IsDateString
    - `fechaHasta?`: `string` — IsDateString
    - `ordenDireccion?`: `'asc' | 'desc'` — IsIn(['asc', 'desc'])
- Responde: `{ data: ({ tipoRegistro: 'OPERACION'; fecha: string; operacion: { reautenticadoEn: null | string; iniciadoEn: null | string; finalizadoEn: null | string; canceladoEn: null | string; creadoEn: string; actualizadoEn: string; id: number; empresaId: number; cuentaPppoeId: number; mikrotikRouterId: number; perfilHomologacionId: null | number; instalacionId: null | number; reintentoDeId: null | number; numeroIntento: number; claveIdempotencia: string; tipo: 'CREAR_SECRET' | 'ACTIVAR_SECRET' | 'SUSPENDER_SERVICIO' | 'ELIMINAR_SECRET'; origen: 'OPERADOR' | 'SISTEMA' | 'COBRANZA_AUTOMATICA'; canal: 'SSH' | 'ROUTEROS_API' | 'MANUAL'; estado: 'PENDIENTE' | 'AUTORIZADA' | 'EJECUTANDO' | 'EXITOSA' | 'PARCIAL' | 'FALLIDA' | 'CANCELADA'; iniciadoPorId: null | number; reautenticadoPorId: null | number; requiereReautenticacion: boolean; reautenticacionExitosa: null | boolean; usuarioPppoeSnapshot: string; codigoPerfilSnapshot: null | string; routerHostSnapshot: null | string; routerPuertoSnapshot: null | number; motivo: null | string; resultado: unknown; errorCodigo: null | string; errorMensaje: null | string; duracionMs: null | number }; actores: { iniciadoPor: null | { id: number; nombre: string; correo: string; telefono: null | string; rol: string; activo: boolean }; reautenticadoPor: null | { id: number; nombre: string; correo: string; telefono: null | string; rol: string; activo: boolean } }; contexto: { accesoInternet: { activadoEn: null | string; suspendidoEn: null | string; dadoDeBajaEn: null | string; creadoEn: string; actualizadoEn: string; id: number; tecnologia: string; metodoAutenticacion: string; estado: string; servicioInternet: null | {…} }; cuentaPppoe: { generadoEn: string; secretCreadoEn: null | string; activadoEn: null | string; suspendidoEn: null | string; eliminado…`

## `PppoeAuditoriaController`

Código: `src/modules/pppoe-auditoria/presentation/http/pppoe-auditoria.controller.ts`

### GET /pppoe-auditoria

- Acceso: Roles: ROLES_PPPOE
- Query `ListarPppoeAuditoriasQueryDto`:
    - `empresaId?`: `number` — IsInt, Min(1)
    - `page?`: `number` — IsInt, Min(1)
    - `limit?`: `number` — IsInt, Min(1), Max(100)
    - `search?`: `string` — IsString, MaxLength(120)
    - `accion?`: `'PERFIL_HOMOLOGADO' | 'PERFIL_ACTUALIZADO' | 'PERFIL_ACTIVADO' | 'PERFIL_DESACTIVADO' | 'PREALTA_CREADA' | 'PREALTA_CANCELADA' | 'CONTRASENA_GENERADA' | 'CREACION_AUTORIZADA' | 'CREACION_CANCELADA' | 'SECRET_CREADO' |…` — IsEnum(AccionAuditoriaPppoe)
    - `origen?`: `'OPERADOR' | 'SISTEMA' | 'COBRANZA_AUTOMATICA'` — IsEnum(OrigenOperacionPppoe)
    - `clienteId?`: `number` — IsInt, Min(1)
    - `instalacionId?`: `number` — IsInt, Min(1)
    - `accesoInternetId?`: `number` — IsInt, Min(1)
    - `cuentaPppoeId?`: `number` — IsInt, Min(1)
    - `perfilHomologacionId?`: `number` — IsInt, Min(1)
    - `operadorId?`: `number` — IsInt, Min(1)
    - `fechaDesde?`: `string` — IsDateString
    - `fechaHasta?`: `string` — IsDateString
    - `ordenPor?`: `'id' | 'creadoEn'` — IsIn(['creadoEn', 'id'])
    - `ordenDireccion?`: `'asc' | 'desc'` — IsIn(['asc', 'desc'])
- Responde: `{ data: ({ id: number; empresaId: number; clienteId: null | number; accesoInternetId: null | number; cuentaPppoeId: null | number; perfilHomologacionId: null | number; instalacionId: null | number; desinstalacionId: null | number; operacionId: null | number; operadorId: null | number; origen: 'OPERADOR' | 'SISTEMA' | 'COBRANZA_AUTOMATICA'; accion: 'PERFIL_HOMOLOGADO' | 'PERFIL_ACTUALIZADO' | 'PERFIL_ACTIVADO' | 'PERFIL_DESACTIVADO' | 'PREALTA_CREADA' | 'PREALTA_CANCELADA' | 'CONTRASENA_GENERADA' | 'CREACION_AUTORIZADA' | 'CREACION_CANCELADA' | 'SECRET_CREADO' | 'SECRET_HABILITADO' | 'SERVICIO_ACTIVADO' | 'SERVICIO_REACTIVADO' | 'SECRET_DESHABILITADO' | 'SERVICIO_SUSPENDIDO' | 'SESION_ACTIVA_REMOVIDA' | 'DESINSTALACION_AUTORIZADA' | 'DESINSTALACION_RECHAZADA' | 'SECRET_ELIMINADO' | 'REAUTENTICACION_EXITOSA' | 'REAUTENTICACION_FALLIDA' | 'OPERACION_INICIADA' | 'OPERACION_EXITOSA' | 'OPERACION_FALLIDA' | 'OPERACION_PARCIAL' | 'OPERACION_CANCELADA' | 'OPERACION_REINTENTADA' | 'OPERACION_CREADA' | 'OPERACION_RECUPERADA' | 'SINCRONIZACION_EXITOSA' | 'SINCRONIZACION_FALLIDA' | 'DESINCRONIZACION_DETECTADA' | 'HOJA_VISUALIZADA' | 'HOJA_GENERADA' | 'CUENTA_EXTERNA_VERIFICADA' | 'CUENTA_EXTERNA_VERIFICACION_FALLIDA' | 'CUENTA_EXTERNA_ADOPTADA'; descripcion: string; estadoCuentaAnterior: null | 'PENDIENTE_CREACION' | 'EN_INSTALACION' | 'PENDIENTE_ACTIVACION' | 'EN_ACTIVACION' | 'ACTIVA' | 'EN_SUSPENSION' | 'SUSPENDIDA' | 'EN_DESINSTALACION' | 'ELIMINADA' | 'CANCELADA' | 'ERROR'; estadoCuentaNuevo: null | 'PENDIENTE_CREACION' | 'EN_INSTALACION' | 'PENDIENTE_ACTIVACION' | 'EN_ACTIVACION' | 'ACTIVA' | 'EN_SUSPENSION' | 'SUSPENDIDA' | 'EN_DESINSTALACION' | 'ELIMINADA' | 'CANCELADA' | 'ERROR'; usuarioPppoeSnapshot: null | string; perfilCodigoSnapshot: null | string; operadorNombreSnapsh…`
