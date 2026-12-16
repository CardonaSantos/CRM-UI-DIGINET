# cliente-instalacion

## `ClienteInstalacionController`

Código: `src/modules/cliente-instalacion/presentation/http/cliente-instalacion.controller.ts`

### POST /cliente-instalaciones

- Acceso: Roles: ROLES_OFICINA
- Body `CrearClienteInstalacionDto`:
    - `empresaId?`: `number` — transforma, IsInt, Min(1)
    - `clienteId`: `number` — transforma, IsInt, Min(1)
    - `servicioInternetId?`: `number` — transforma, IsInt, Min(1)
    - `ticketId?`: `number` — transforma, IsInt, Min(1)
    - `asesorId?`: `number` — transforma, IsInt, Min(1)
    - `acceso`: `{ modo: 'NUEVO'; tecnologia: 'FIBRA_GPON' | 'INALAMBRICO' | 'ETHERNET' | 'OTRO'; metodoAutenticacion: 'PPPOE' | 'DHCP' | 'IP_ESTATICA' | 'NINGUNO'; mikrotikRouterId?: number } | { modo: 'EXISTENTE'; accesoInternetId: …` — IsDefined, ValidateNested
    - `tipo?`: `'NUEVA' | 'REINSTALACION' | 'TRASLADO' | 'CAMBIO_EQUIPO' | 'MIGRACION_PLAN' | 'MIGRACION_TECNOLOGIA' | 'OTRO'` — IsEnum(TipoInstalacionCliente)
    - `estado?`: `'PROGRAMADA' | 'EN_PROCESO' | 'COMPLETADA' | 'CANCELADA' | 'FALLIDA' | 'REPROGRAMADA'` — IsEnum(EstadoInstalacionCliente)
    - `descripcion?`: `string` — transforma, IsString, MaxLength(500)
    - `motivo?`: `string` — transforma, IsString, MaxLength(1000)
    - `observaciones?`: `string` — transforma, IsString, MaxLength(2000)
    - `fechaProgramada?`: `string` — IsDateString
    - `fechaInicio?`: `string` — IsDateString
    - `direccionInstalacion?`: `string` — transforma, IsString, MaxLength(500)
    - `referenciaUbicacion?`: `string` — transforma, IsString, MaxLength(500)
    - `coordenadas?`: `string` — transforma, IsString, MaxLength(100)
    - `costos?`: `{ costoInstalacion?: number; costoMateriales?: number; costoManoObra?: number; costoOtros?: number; montoCobradoCliente?: number; saldoPendiente?: number; notas?: string }` — ValidateNested
    - `tecnicos?`: `({ tecnicoId: number; rol?: 'RESPONSABLE' | 'APOYO' | 'SUPERVISOR' | 'COBRADOR' | 'OTRO'; esResponsable?: boolean; observaciones?: null | string })[]` — IsArray, ArrayMaxSize(20), ArrayUnique((tecnico: AsignarTecnicoInstalacionDto) => tecnico.tecnicoId), ValidateNested
- Responde: `{ instalacion: { id: null | number }; detalle: { cliente: { id: number; nombre: string; apellidos: null | string; telefono: null | string; dpi: null | string; direccion: null | string }; cuentaPppoe: null | { id: number }; acceso: null | { accesoInternetId: number; tecnologia: string; metodoAutenticacion: string; estado: string }; acciones: { editar: { habilitada: boolean; motivo: null | string }; reprogramar: { habilitada: boolean; motivo: null | string }; completar: { habilitada: boolean; motivo: null | string }; cancelar: { habilitada: boolean; motivo: null | string }; anular: { habilitada: boolean; motivo: null | string }; eliminar: { habilitada: boolean; motivo: null | string }; subirEvidencia: { habilitada: boolean; motivo: null | string }; revelarCredenciales: { habilitada: boolean; motivo: null | string }; reintentarPrealta: { habilitada: boolean; motivo: null | string } }; servicioInternet: null | { id: number; nombre: string; velocidad: null | string; precio: null | string | number }; participantes: { asesor: null | { id: number; nombre: string; correo: null | string; telefono: null | string; avatarUrl: null | string; activo: boolean }; creadoPor: null | { id: number; nombre: string; correo: null | string; telefono: null | string; avatarUrl: null | string; activo: boolean }; completadoPor: null | { id: number; nombre: string; correo: null | string; telefono: null | string; avatarUrl: null | string; activo: boolean } }; tecnicos: ({ id: number; instalacionId: number; tecnicoId: null | number; rol: 'RESPONSABLE' | 'APOYO' | 'SUPERVISOR' | 'COBRADOR' | 'OTRO'; esResponsable: boolean; tiempoMinutos: null | number; observaciones: null | string; tecnicoNombreSnapshot: null | string; tecnico: null | { id: number; nombre: string; correo: null | string; telefono: null …`

### POST /cliente-instalaciones/:instalacionId/accesos/:accesoInternetId/prealta-pppoe/reintentar

- Acceso: Roles: ROLES_OFICINA, ROLES_TECNICO
- Ruta `instalacionId`: `number`
- Ruta `accesoInternetId`: `number`
- Body `ReintentarPrealtaPppoeDto`:
    - `mikrotikRouterId`: `number` — IsInt, Min(1)
- Responde: `{ aplica: boolean; estado: 'CREADA' | 'YA_EXISTIA'; cuentaPppoeId: number; perfilHomologacionId: number; usuario: string; estadoCuenta: 'PENDIENTE_CREACION' | 'EN_INSTALACION' | 'PENDIENTE_ACTIVACION' | 'EN_ACTIVACION' | 'ACTIVA' | 'EN_SUSPENSION' | 'SUSPENDIDA' | 'EN_DESINSTALACION' | 'ELIMINADA' | 'CANCELADA' | 'ERROR'; generadoEn: string; mensaje: null; reintentable: boolean }`

### POST /cliente-instalaciones/:instalacionId/credenciales-pppoe/revelar

- Acceso: Roles: ROLES_OFICINA, ROLES_TECNICO
- Código: HttpStatus.OK
- Ruta `instalacionId`: `number`
- Responde: `{ instalacionId: number; credenciales: ({ cuentaPppoeId: number; accesoInternetId: number; perfilHomologacionId: number; mikrotikRouterId: number; servicioInternetId: number; codigoPerfil: string; usuario: string; contrasena: string; estadoCuenta: 'PENDIENTE_CREACION' | 'EN_INSTALACION' | 'PENDIENTE_ACTIVACION' | 'EN_ACTIVACION' | 'ACTIVA' | 'EN_SUSPENSION' | 'SUSPENDIDA' | 'EN_DESINSTALACION' | 'ELIMINADA' | 'CANCELADA' | 'ERROR'; generadoEn: string })[] }`

### GET /cliente-instalaciones

- Acceso: cualquier sesión
- Query `FiltrarClienteInstalacionesDto`:
    - `empresaId?`: `number` — IsInt, Min(1), transforma
    - `page?`: `number` — IsInt, Min(1), transforma
    - `limit?`: `number` — IsInt, Min(1), transforma
    - `search?`: `string` — IsString
    - `clienteId?`: `number` — IsInt, Min(1), transforma
    - `tecnicoId?`: `number` — IsInt, Min(1), transforma
    - `servicioInternetId?`: `number` — IsInt, Min(1), transforma
    - `ticketId?`: `number` — IsInt, Min(1), transforma
    - `asesorId?`: `number` — IsInt, Min(1), transforma
    - `creadoPorId?`: `number` — IsInt, Min(1), transforma
    - `completadoPorId?`: `number` — IsInt, Min(1), transforma
    - `estado?`: `'PROGRAMADA' | 'EN_PROCESO' | 'COMPLETADA' | 'CANCELADA' | 'FALLIDA' | 'REPROGRAMADA'` — IsEnum(EstadoInstalacionCliente)
    - `tipo?`: `'NUEVA' | 'REINSTALACION' | 'TRASLADO' | 'CAMBIO_EQUIPO' | 'MIGRACION_PLAN' | 'MIGRACION_TECNOLOGIA' | 'OTRO'` — IsEnum(TipoInstalacionCliente)
    - `fechaProgramadaDesde?`: `string` — IsDateString
    - `fechaProgramadaHasta?`: `string` — IsDateString
    - `fechaFinalizacionDesde?`: `string` — IsDateString
    - `fechaFinalizacionHasta?`: `string` — IsDateString
- Responde: `{ data: ({ cliente: { id: number; nombre: string; apellidos: null | string; telefono: null | string; dpi: null | string; direccion: null | string }; servicioInternet: null | { id: number; nombre: string; velocidad: null | string; precio: null | number }; tecnicoResponsable: null | { asignacionId: number; tecnicoId: null | number; nombre: string; avatarUrl: null | string }; asesor: null | { id: number; nombre: string; correo: null | string; telefono: null | string; avatarUrl: null | string; activo: boolean }; conteos: { tecnicos: number; evidencias: number; equipos: number }; id: null | number; empresaId: number; clienteId: number; servicioInternetId: null | number; ticketId: null | number; asesorId: null | number; creadoPorId: null | number; completadoPorId: null | number; tipo: 'NUEVA' | 'REINSTALACION' | 'TRASLADO' | 'CAMBIO_EQUIPO' | 'MIGRACION_PLAN' | 'MIGRACION_TECNOLOGIA' | 'OTRO'; estado: 'PROGRAMADA' | 'EN_PROCESO' | 'COMPLETADA' | 'CANCELADA' | 'FALLIDA' | 'REPROGRAMADA'; fechaProgramada: null | ISO; fechaInicio: null | ISO; fechaFinalizacion: null | ISO; fechaCancelacion: null | ISO; fechaActivacionServicio: null | ISO; motivo: null | string; descripcion: null | string; observaciones: null | string; resultado: null | string; ubicacion: { direccion: null | string; referencia: null | string; latitud: null | number; longitud: null | number }; costos: { costoInstalacion: number; costoMateriales: number; costoManoObra: number; costoOtros: number; montoCobradoCliente: number; notas: null | string }; creadoEn: null | ISO; actualizadoEn: null | ISO })[]; meta: { total: number; page: number; limit: number; totalPages: number } }`

### GET /cliente-instalaciones/contadores

- Acceso: cualquier sesión
- Query `ContarClienteInstalacionesQueryDto`:
    - `search?`: `string` — IsString
    - `asesorId?`: `number` — IsInt, Min(1), transforma
    - `servicioInternetId?`: `number` — IsInt, Min(1), transforma
    - `clienteId?`: `number` — IsInt, Min(1), transforma
    - `creadoPorId?`: `number` — IsInt, Min(1), transforma
    - `tecnicoId?`: `number` — IsInt, Min(1), transforma
    - `ticketId?`: `number` — IsInt, Min(1), transforma
    - `tipo?`: `'NUEVA' | 'REINSTALACION' | 'TRASLADO' | 'CAMBIO_EQUIPO' | 'MIGRACION_PLAN' | 'MIGRACION_TECNOLOGIA' | 'OTRO'` — IsEnum(TipoInstalacionCliente)
    - `completadoPorId?`: `number` — IsInt, Min(1), transforma
    - `fechaProgramadaDesde?`: `string` — IsDateString
    - `fechaProgramadaHasta?`: `string` — IsDateString
    - `fechaFinalizacionDesde?`: `string` — IsDateString
    - `fechaFinalizacionHasta?`: `string` — IsDateString
- Responde: `{ porEstado: { PROGRAMADA: number; EN_PROCESO: number; COMPLETADA: number; CANCELADA: number; FALLIDA: number; REPROGRAMADA: number }; total: number }`

### GET /cliente-instalaciones/mis-asignadas

- Acceso: Roles: ROLES_TECNICO
- Query `FiltrarMisInstalacionesAsignadasDto`:
    - `page?`: `number` — IsInt, Min(1), transforma
    - `limit?`: `number` — IsInt, Min(1), transforma
    - `search?`: `string` — IsString
    - `estado?`: `'PROGRAMADA' | 'EN_PROCESO' | 'COMPLETADA' | 'CANCELADA' | 'FALLIDA' | 'REPROGRAMADA'` — IsEnum(EstadoInstalacionCliente)
    - `fechaProgramadaDesde?`: `string` — IsDateString
    - `fechaProgramadaHasta?`: `string` — IsDateString
- Responde: `{ data: ({ id: null | number; empresaId: number; tipo: 'NUEVA' | 'REINSTALACION' | 'TRASLADO' | 'CAMBIO_EQUIPO' | 'MIGRACION_PLAN' | 'MIGRACION_TECNOLOGIA' | 'OTRO'; estado: 'PROGRAMADA' | 'EN_PROCESO' | 'COMPLETADA' | 'CANCELADA' | 'FALLIDA' | 'REPROGRAMADA'; agenda: { creadoEn: null | ISO; programadaPara: null | ISO; inicioReal: null | ISO; finalizacionReal: null | ISO }; cliente: { id: number; nombreCompleto: string; telefono: null | string; direccion: null | string }; ubicacion: { direccion: null | string; referencia: null | string; latitud: null | number; longitud: null | number }; servicioInternet: null | { id: number; nombre: string; velocidad: null | string; precio: null | number }; cobro: { costoInstalacion: number; montoCobradoCliente: number; pendienteCobrar: number }; miAsignacion: { asignacionId: number; tecnicoId: null | number; rol: string; esResponsable: boolean }; tecnicoResponsable: null | { asignacionId: number; tecnicoId: null | number; nombre: string; avatarUrl: null | string }; conteos: { tecnicos: number; evidencias: number; equipos: number } })[]; meta: { total: number; page: number; limit: number; totalPages: number } }`

### GET /cliente-instalaciones/:id/tecnica

- Acceso: Roles: ROLES_TECNICO
- Ruta `id`: `number`
- Responde: `{ id: null | number; empresaId: number; tipo: 'NUEVA' | 'REINSTALACION' | 'TRASLADO' | 'CAMBIO_EQUIPO' | 'MIGRACION_PLAN' | 'MIGRACION_TECNOLOGIA' | 'OTRO'; estado: 'PROGRAMADA' | 'EN_PROCESO' | 'COMPLETADA' | 'CANCELADA' | 'FALLIDA' | 'REPROGRAMADA'; agenda: { creadoEn: null | ISO; actualizadoEn: null | ISO; programadaPara: null | ISO; inicioReal: null | ISO; finalizacionReal: null | ISO; canceladaEn: null | ISO; servicioActivadoEn: null | ISO }; trabajo: { descripcion: null | string; motivo: null | string; observaciones: null | string; resultado: null | string }; cliente: { id: number; nombreCompleto: string; telefono: null | string; telefonoReferencia: null | string; dpi: null | string; direccion: null | string; observaciones: null | string; municipio: null | string; departamento: null | string; sector: null | string }; ubicacion: { direccion: null | string; referencia: null | string; latitud: null | number; longitud: null | number }; servicioInternet: null | { id: number; nombre: string; velocidad: null | string; precio: null | number }; cobro: { costoInstalacion: number; costoMateriales: number; costoManoObra: number; costoOtros: number; montoCobradoCliente: number; pendienteCobrar: number; notas: null | string }; miAsignacion: null | { asignacionId: number; tecnicoId: null | number; rol: string; esResponsable: boolean }; participantes: ({ asignacionId: number; tecnicoId: null | number; nombre: string; avatarUrl: null | string; rol: string; esResponsable: boolean; tiempoMinutos: null | number; observaciones: null | string })[]; accesos: ({ vinculoId: number; accion: string; id: number; tecnologia: string; metodoAutenticacion: string; estado: string; servicioInternetId: null | number; configuracionTecnica: null | { id: number; potenciaOpticaRxDbm: null | number; sen…`

### GET /cliente-instalaciones/:id

- Acceso: cualquier sesión
- Ruta `id`: `number`
- Responde: `{ cliente: { id: number; nombre: string; apellidos: null | string; telefono: null | string; dpi: null | string; direccion: null | string }; cuentaPppoe: null | { id: number }; acceso: null | { accesoInternetId: number; tecnologia: string; metodoAutenticacion: string; estado: string }; acciones: { editar: { habilitada: boolean; motivo: null | string }; reprogramar: { habilitada: boolean; motivo: null | string }; completar: { habilitada: boolean; motivo: null | string }; cancelar: { habilitada: boolean; motivo: null | string }; anular: { habilitada: boolean; motivo: null | string }; eliminar: { habilitada: boolean; motivo: null | string }; subirEvidencia: { habilitada: boolean; motivo: null | string }; revelarCredenciales: { habilitada: boolean; motivo: null | string }; reintentarPrealta: { habilitada: boolean; motivo: null | string } }; servicioInternet: null | { id: number; nombre: string; velocidad: null | string; precio: null | string | number }; participantes: { asesor: null | { id: number; nombre: string; correo: null | string; telefono: null | string; avatarUrl: null | string; activo: boolean }; creadoPor: null | { id: number; nombre: string; correo: null | string; telefono: null | string; avatarUrl: null | string; activo: boolean }; completadoPor: null | { id: number; nombre: string; correo: null | string; telefono: null | string; avatarUrl: null | string; activo: boolean } }; tecnicos: ({ id: number; instalacionId: number; tecnicoId: null | number; rol: 'RESPONSABLE' | 'APOYO' | 'SUPERVISOR' | 'COBRADOR' | 'OTRO'; esResponsable: boolean; tiempoMinutos: null | number; observaciones: null | string; tecnicoNombreSnapshot: null | string; tecnico: null | { id: number; nombre: string; correo: null | string; telefono: null | string; avatarUrl: null | string; activo: boo…`

### PATCH /cliente-instalaciones/:id

- Acceso: Roles: ROLES_OFICINA
- Ruta `id`: `number`
- Body `ActualizarClienteInstalacionDto`:
    - `tipo?`: `'NUEVA' | 'REINSTALACION' | 'TRASLADO' | 'CAMBIO_EQUIPO' | 'MIGRACION_PLAN' | 'MIGRACION_TECNOLOGIA' | 'OTRO'` — IsEnum(TipoInstalacionCliente)
    - `asesorId?`: `null | number` — IsInt, Min(1)
    - `ticketId?`: `null | number` — IsInt, Min(1)
    - `descripcion?`: `null | string` — IsString, MaxLength(500)
    - `motivo?`: `null | string` — IsString, MaxLength(1_000)
    - `observaciones?`: `null | string` — IsString, MaxLength(2_000)
    - `fechaProgramada?`: `null | string` — IsDateString
    - `direccionInstalacion?`: `null | string` — IsString, MaxLength(500)
    - `referenciaUbicacion?`: `null | string` — IsString, MaxLength(500)
    - `latitud?`: `null | number` — IsNumber
    - `longitud?`: `null | number` — IsNumber
    - `costos?`: `{ costoInstalacion?: number; costoMateriales?: number; costoManoObra?: number; costoOtros?: number; montoCobradoCliente?: number; notasCostos?: null | string }` — ValidateNested
    - `tecnicos?`: `({ tecnicoId: number; rol: 'RESPONSABLE' | 'APOYO' | 'SUPERVISOR' | 'COBRADOR' | 'OTRO'; esResponsable: boolean; tiempoMinutos?: null | number; observaciones?: null | string })[]` — IsArray, ArrayMaxSize(20), ValidateNested
- Responde: `{ id: null | number; empresaId: number; clienteId: number; servicioInternetId: null | number; ticketId: null | number; asesorId: null | number; creadoPorId: null | number; completadoPorId: null | number; tipo: 'NUEVA' | 'REINSTALACION' | 'TRASLADO' | 'CAMBIO_EQUIPO' | 'MIGRACION_PLAN' | 'MIGRACION_TECNOLOGIA' | 'OTRO'; estado: 'PROGRAMADA' | 'EN_PROCESO' | 'COMPLETADA' | 'CANCELADA' | 'FALLIDA' | 'REPROGRAMADA'; fechaProgramada: null | ISO; fechaInicio: null | ISO; fechaFinalizacion: null | ISO; fechaCancelacion: null | ISO; fechaActivacionServicio: null | ISO; motivo: null | string; descripcion: null | string; observaciones: null | string; resultado: null | string; ubicacion: { direccion: null | string; referencia: null | string; latitud: null | number; longitud: null | number }; costos: { costoInstalacion: number; costoMateriales: number; costoManoObra: number; costoOtros: number; montoCobradoCliente: number; notas: null | string }; creadoEn: null | ISO; actualizadoEn: null | ISO }`

### PATCH /cliente-instalaciones/reprogramar/:id

- Acceso: Roles: ROLES_OFICINA, ROLES_TECNICO
- Body `ReprogramarClienteInstalacionDto`:
    - `fechaProgramada`: `ISO` — IsDateString
    - `motivo?`: `null | string` — IsString
- Ruta `id`: `number`
- Responde: `{ id: null | number; empresaId: number; clienteId: number; servicioInternetId: null | number; ticketId: null | number; asesorId: null | number; creadoPorId: null | number; completadoPorId: null | number; tipo: 'NUEVA' | 'REINSTALACION' | 'TRASLADO' | 'CAMBIO_EQUIPO' | 'MIGRACION_PLAN' | 'MIGRACION_TECNOLOGIA' | 'OTRO'; estado: 'PROGRAMADA' | 'EN_PROCESO' | 'COMPLETADA' | 'CANCELADA' | 'FALLIDA' | 'REPROGRAMADA'; fechaProgramada: null | ISO; fechaInicio: null | ISO; fechaFinalizacion: null | ISO; fechaCancelacion: null | ISO; fechaActivacionServicio: null | ISO; motivo: null | string; descripcion: null | string; observaciones: null | string; resultado: null | string; ubicacion: { direccion: null | string; referencia: null | string; latitud: null | number; longitud: null | number }; costos: { costoInstalacion: number; costoMateriales: number; costoManoObra: number; costoOtros: number; montoCobradoCliente: number; notas: null | string }; creadoEn: null | ISO; actualizadoEn: null | ISO }`

### POST /cliente-instalaciones/iniciar/:id

- Acceso: Roles: ROLES_TECNICO
- Código: HttpStatus.OK
- Body `IniciarInstalacionClienteDto`:
    - `fechaInicio?`: `string` — IsDateString
- Ruta `id`: `number`
- Responde: `{ id: null | number; empresaId: number; clienteId: number; servicioInternetId: null | number; ticketId: null | number; asesorId: null | number; creadoPorId: null | number; completadoPorId: null | number; tipo: 'NUEVA' | 'REINSTALACION' | 'TRASLADO' | 'CAMBIO_EQUIPO' | 'MIGRACION_PLAN' | 'MIGRACION_TECNOLOGIA' | 'OTRO'; estado: 'PROGRAMADA' | 'EN_PROCESO' | 'COMPLETADA' | 'CANCELADA' | 'FALLIDA' | 'REPROGRAMADA'; fechaProgramada: null | ISO; fechaInicio: null | ISO; fechaFinalizacion: null | ISO; fechaCancelacion: null | ISO; fechaActivacionServicio: null | ISO; motivo: null | string; descripcion: null | string; observaciones: null | string; resultado: null | string; ubicacion: { direccion: null | string; referencia: null | string; latitud: null | number; longitud: null | number }; costos: { costoInstalacion: number; costoMateriales: number; costoManoObra: number; costoOtros: number; montoCobradoCliente: number; notas: null | string }; creadoEn: null | ISO; actualizadoEn: null | ISO }`

### POST /cliente-instalaciones/:instalacionId/pppoe/activar

- Acceso: Roles: ROLES_OFICINA · OperacionSensible
- Código: HttpStatus.OK
- Ruta `instalacionId`: `number`
- Body `ActivarPppoeInstalacionDto`:
    - `contrasenaActual`: `string` — IsString, MinLength(1), MaxLength(200)
- Responde: `{ instalacion: { id: null | number; empresaId: number; clienteId: number; servicioInternetId: null | number; ticketId: null | number; asesorId: null | number; creadoPorId: null | number; completadoPorId: null | number; tipo: 'NUEVA' | 'REINSTALACION' | 'TRASLADO' | 'CAMBIO_EQUIPO' | 'MIGRACION_PLAN' | 'MIGRACION_TECNOLOGIA' | 'OTRO'; estado: 'PROGRAMADA' | 'EN_PROCESO' | 'COMPLETADA' | 'CANCELADA' | 'FALLIDA' | 'REPROGRAMADA'; fechaProgramada: null | ISO; fechaInicio: null | ISO; fechaFinalizacion: null | ISO; fechaCancelacion: null | ISO; fechaActivacionServicio: null | ISO; motivo: null | string; descripcion: null | string; observaciones: null | string; resultado: null | string; ubicacion: { direccion: null | string; referencia: null | string; latitud: null | number; longitud: null | number }; costos: { costoInstalacion: number; costoMateriales: number; costoManoObra: number; costoOtros: number; montoCobradoCliente: number; notas: null | string }; creadoEn: null | ISO; actualizadoEn: null | ISO }; pppoe: { accesoInternetId: number; cuentaPppoeId: number; activadoEn: string; creacion: { operacionId: number; tipo: 'CREAR_SECRET' | 'ACTIVAR_SECRET' | 'SUSPENDER_SERVICIO' | 'ELIMINAR_SECRET'; estadoOperacion: 'PENDIENTE' | 'AUTORIZADA' | 'EJECUTANDO' | 'EXITOSA' | 'PARCIAL' | 'FALLIDA' | 'CANCELADA'; estadoCuenta: null | 'PENDIENTE_CREACION' | 'EN_INSTALACION' | 'PENDIENTE_ACTIVACION' | 'EN_ACTIVACION' | 'ACTIVA' | 'EN_SUSPENSION' | 'SUSPENDIDA' | 'EN_DESINSTALACION' | 'ELIMINADA' | 'CANCELADA' | 'ERROR'; numeroIntento: number; reintentable: boolean; errorCodigo: null | string; errorMensaje: null | string; omitida: boolean; motivo?: void } | { omitida: boolean; motivo: string }; activacion: { operacionId: number; tipo: 'CREAR_SECRET' | 'ACTIVAR_SECRET' | 'SUSPENDER_SERVIC…`

### POST /cliente-instalaciones/completar/:id

- Acceso: Roles: ROLES_OFICINA, ROLES_TECNICO
- Body `CompletarClienteInstalacionDto`:
    - `resultado?`: `null | string` — IsString
    - `observaciones?`: `null | string` — IsString
    - `fechaFinalizacion?`: `ISO` — IsDateString
    - `activarServicio?`: `boolean` — IsBoolean
- Ruta `id`: `number`
- Responde: `{ id: null | number; empresaId: number; clienteId: number; servicioInternetId: null | number; ticketId: null | number; asesorId: null | number; creadoPorId: null | number; completadoPorId: null | number; tipo: 'NUEVA' | 'REINSTALACION' | 'TRASLADO' | 'CAMBIO_EQUIPO' | 'MIGRACION_PLAN' | 'MIGRACION_TECNOLOGIA' | 'OTRO'; estado: 'PROGRAMADA' | 'EN_PROCESO' | 'COMPLETADA' | 'CANCELADA' | 'FALLIDA' | 'REPROGRAMADA'; fechaProgramada: null | ISO; fechaInicio: null | ISO; fechaFinalizacion: null | ISO; fechaCancelacion: null | ISO; fechaActivacionServicio: null | ISO; motivo: null | string; descripcion: null | string; observaciones: null | string; resultado: null | string; ubicacion: { direccion: null | string; referencia: null | string; latitud: null | number; longitud: null | number }; costos: { costoInstalacion: number; costoMateriales: number; costoManoObra: number; costoOtros: number; montoCobradoCliente: number; notas: null | string }; creadoEn: null | ISO; actualizadoEn: null | ISO }`

### POST /cliente-instalaciones/cancelar/:id

- Acceso: Roles: ROLES_OFICINA, ROLES_TECNICO
- Body `CancelarClienteInstalacionDto`:
    - `motivo?`: `string` — IsString
    - `observaciones?`: `null | string` — IsString
    - `fechaCancelacion?`: `ISO` — IsDateString
- Ruta `id`: `number`
- Responde: `{ pppoe: 'LIBERADA' | 'EN_ROUTER' | 'NO_APLICA'; id: null | number; empresaId: number; clienteId: number; servicioInternetId: null | number; ticketId: null | number; asesorId: null | number; creadoPorId: null | number; completadoPorId: null | number; tipo: 'NUEVA' | 'REINSTALACION' | 'TRASLADO' | 'CAMBIO_EQUIPO' | 'MIGRACION_PLAN' | 'MIGRACION_TECNOLOGIA' | 'OTRO'; estado: 'PROGRAMADA' | 'EN_PROCESO' | 'COMPLETADA' | 'CANCELADA' | 'FALLIDA' | 'REPROGRAMADA'; fechaProgramada: null | ISO; fechaInicio: null | ISO; fechaFinalizacion: null | ISO; fechaCancelacion: null | ISO; fechaActivacionServicio: null | ISO; motivo: null | string; descripcion: null | string; observaciones: null | string; resultado: null | string; ubicacion: { direccion: null | string; referencia: null | string; latitud: null | number; longitud: null | number }; costos: { costoInstalacion: number; costoMateriales: number; costoManoObra: number; costoOtros: number; montoCobradoCliente: number; notas: null | string }; creadoEn: null | ISO; actualizadoEn: null | ISO }`

### POST /cliente-instalaciones/anular/:id

- Acceso: Roles: ROLES_ADMINISTRACION · OperacionSensible
- Código: HttpStatus.OK
- Ruta `id`: `number`
- Body `AnularClienteInstalacionDto`:
    - `motivo`: `string` — IsString, MinLength(5), MaxLength(500)
    - `contrasenaActual`: `string` — IsString, MinLength(1), MaxLength(200)
- Responde: `{ pppoe: 'LIBERADA' | 'EN_ROUTER' | 'NO_APLICA'; id: null | number; empresaId: number; clienteId: number; servicioInternetId: null | number; ticketId: null | number; asesorId: null | number; creadoPorId: null | number; completadoPorId: null | number; tipo: 'NUEVA' | 'REINSTALACION' | 'TRASLADO' | 'CAMBIO_EQUIPO' | 'MIGRACION_PLAN' | 'MIGRACION_TECNOLOGIA' | 'OTRO'; estado: 'PROGRAMADA' | 'EN_PROCESO' | 'COMPLETADA' | 'CANCELADA' | 'FALLIDA' | 'REPROGRAMADA'; fechaProgramada: null | ISO; fechaInicio: null | ISO; fechaFinalizacion: null | ISO; fechaCancelacion: null | ISO; fechaActivacionServicio: null | ISO; motivo: null | string; descripcion: null | string; observaciones: null | string; resultado: null | string; ubicacion: { direccion: null | string; referencia: null | string; latitud: null | number; longitud: null | number }; costos: { costoInstalacion: number; costoMateriales: number; costoManoObra: number; costoOtros: number; montoCobradoCliente: number; notas: null | string }; creadoEn: null | ISO; actualizadoEn: null | ISO }`

### POST /cliente-instalaciones/eliminar/:id

- Acceso: Roles: ROLES_ADMINISTRACION · OperacionSensible
- Código: HttpStatus.OK
- Ruta `id`: `number`
- Body `EliminarClienteInstalacionDto`:
    - `contrasenaActual`: `string` — IsString, MinLength(1), MaxLength(200)
- Responde: `{ id: number; pppoe: 'LIBERADA' | 'EN_ROUTER' | 'NO_APLICA' }`

### POST /cliente-instalaciones/:id/evidencias/upload

- Acceso: Roles: ROLES_OFICINA, ROLES_TECNICO
- Multipart: `FileInterceptor('file')`
- Ruta `id`: `number`
- Archivo `file`: `unknown`
- Body `SubirEvidenciaInstalacionDto`:
    - `tipo`: `'ANTES' | 'DESPUES' | 'EQUIPO' | 'ROUTER' | 'ONU' | 'ANTENA' | 'CABLEADO' | 'UBICACION' | 'FIRMA' | 'BOLETA' | 'RECIBO' | 'DOCUMENTO' | 'OTRO'` — IsEnum(TipoEvidenciaClienteOperacion)
    - `descripcion?`: `null | string` — IsString
    - `orden?`: `number` — IsInt, Min(0), transforma
- Responde: `{ id: null | number; instalacionId: number; mediaId: number; tipo: 'ANTES' | 'DESPUES' | 'EQUIPO' | 'ROUTER' | 'ONU' | 'ANTENA' | 'CABLEADO' | 'UBICACION' | 'FIRMA' | 'BOLETA' | 'RECIBO' | 'DOCUMENTO' | 'OTRO'; descripcion: null | string; orden: number; creadoEn: null | string }`

### DELETE /cliente-instalaciones/delete-all

- Acceso: RETIRADO (410): no usar
- Responde: `void`
