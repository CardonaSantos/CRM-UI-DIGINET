# cliente-desinstalacion

## `ClienteDesinstalacionController`

Código: `src/modules/cliente-desinstalacion/presentation/http/cliente-desinstalacion.controller.ts`

### GET /cliente-desinstalaciones/autorizaciones/pendientes

- Acceso: cualquier sesión
- Query `FiltrarAutorizacionesPendientesDto`:
    - `page?`: `number` — IsInt, Min(1)
    - `limit?`: `number` — IsInt, Min(1), Max(100)
- Responde: `{ data: ({ autorizacion: { id: null | number; desinstalacionId: number; solicitadoPorId: null | number; autorizadoPorId: null | number; estado: 'PENDIENTE' | 'APROBADA' | 'RECHAZADA' | 'ANULADA'; motivoSolicitud: null | string; comentarioAutorizador: null | string; fechaSolicitud: null | ISO; fechaRespuesta: null | ISO }; solicitadoPor: null | { id: number; nombre: string }; desinstalacion: { cliente: { id: number; nombre: string; apellidos: null | string; telefono: null | string; direccion: null | string }; servicioInternet: null | { id: number; nombre: string; velocidad: null | string; precio: number }; id: number; clienteId: number; servicioInternetId: null | number; tipo: string; motivo: null | string; estado: string; fechaProgramada: null | ISO; observaciones: null | string } })[]; meta: { total: number; page: number; limit: number; totalPages: number } }`

### PATCH /cliente-desinstalaciones/autorizaciones/:id/aprobar

- Acceso: Roles: ROLES_OFICINA · OperacionSensible
- Ruta `id`: `number`
- Body `AprobarDesinstalacionAutorizacionDto`:
    - `contrasenaActual`: `string` — IsString, MinLength(1), MaxLength(255)
    - `comentarioAutorizador?`: `null | string` — IsString, MaxLength(500)
- Responde: `{ autorizacion: { id: null | number; desinstalacionId: number; solicitadoPorId: null | number; autorizadoPorId: null | number; estado: 'PENDIENTE' | 'APROBADA' | 'RECHAZADA' | 'ANULADA'; motivoSolicitud: null | string; comentarioAutorizador: null | string; fechaSolicitud: null | ISO; fechaRespuesta: null | ISO }; desinstalacion: { id: null | number; empresaId: number; clienteId: number; servicioInternetId: null | number; ticketId: null | number; accesoInternetId: null | number; solicitadoPorId: null | number; ejecutadoPorId: null | number; creadoPorId: null | number; tipo: 'COMPLETA' | 'PARCIAL' | 'RETIRO_EQUIPO' | 'CAMBIO_DOMICILIO' | 'CANCELACION_SERVICIO' | 'OTRO'; motivo: null | 'VOLUNTARIA' | 'MORA' | 'CAMBIO_DOMICILIO' | 'MAL_SERVICIO' | 'FRAUDE' | 'FALLA_TECNICA' | 'CAMBIO_PROVEEDOR' | 'CLIENTE_NO_LOCALIZADO' | 'OTRO'; estado: 'PROGRAMADA' | 'EN_PROCESO' | 'COMPLETADA' | 'CANCELADA' | 'FALLIDA'; fechaSolicitud: null | ISO; fechaProgramada: null | ISO; fechaInicio: null | ISO; fechaFinalizacion: null | ISO; fechaCancelacion: null | ISO; requiereRetiroEquipo: boolean; equipoRecuperado: boolean; costos: { saldoClienteAlMomento: number; costoDesinstalacion: number; costoTransporte: number; costoManoObra: number; costoOtros: number }; direccionServicio: null | string; referenciaUbicacion: null | string; latitud: null | number; longitud: null | number; firmadoPor: null | string; dpiFirmante: null | string; conforme: null | boolean; observaciones: null | string; resultado: null | string; metadata: null | {}; creadoEn: null | ISO; actualizadoEn: null | ISO } }`

### PATCH /cliente-desinstalaciones/autorizaciones/:id/rechazar

- Acceso: Roles: ROLES_OFICINA
- Ruta `id`: `number`
- Body `RechazarDesinstalacionAutorizacionDto`:
    - `comentarioAutorizador?`: `null | string` — IsString
- Responde: `{ autorizacion: { id: null | number; desinstalacionId: number; solicitadoPorId: null | number; autorizadoPorId: null | number; estado: 'PENDIENTE' | 'APROBADA' | 'RECHAZADA' | 'ANULADA'; motivoSolicitud: null | string; comentarioAutorizador: null | string; fechaSolicitud: null | ISO; fechaRespuesta: null | ISO }; desinstalacion: { id: null | number; empresaId: number; clienteId: number; servicioInternetId: null | number; ticketId: null | number; accesoInternetId: null | number; solicitadoPorId: null | number; ejecutadoPorId: null | number; creadoPorId: null | number; tipo: 'COMPLETA' | 'PARCIAL' | 'RETIRO_EQUIPO' | 'CAMBIO_DOMICILIO' | 'CANCELACION_SERVICIO' | 'OTRO'; motivo: null | 'VOLUNTARIA' | 'MORA' | 'CAMBIO_DOMICILIO' | 'MAL_SERVICIO' | 'FRAUDE' | 'FALLA_TECNICA' | 'CAMBIO_PROVEEDOR' | 'CLIENTE_NO_LOCALIZADO' | 'OTRO'; estado: 'PROGRAMADA' | 'EN_PROCESO' | 'COMPLETADA' | 'CANCELADA' | 'FALLIDA'; fechaSolicitud: null | ISO; fechaProgramada: null | ISO; fechaInicio: null | ISO; fechaFinalizacion: null | ISO; fechaCancelacion: null | ISO; requiereRetiroEquipo: boolean; equipoRecuperado: boolean; costos: { saldoClienteAlMomento: number; costoDesinstalacion: number; costoTransporte: number; costoManoObra: number; costoOtros: number }; direccionServicio: null | string; referenciaUbicacion: null | string; latitud: null | number; longitud: null | number; firmadoPor: null | string; dpiFirmante: null | string; conforme: null | boolean; observaciones: null | string; resultado: null | string; metadata: null | {}; creadoEn: null | ISO; actualizadoEn: null | ISO } }`

### POST /cliente-desinstalaciones

- Acceso: Roles: ROLES_OFICINA
- Body `CrearClienteDesinstalacionDto`:
    - `clienteId`: `number` — IsInt, Min(1)
    - `accesoInternetId`: `number` — IsInt, Min(1)
    - `ticketId?`: `null | number` — IsInt, Min(1)
    - `tipo`: `'COMPLETA' | 'PARCIAL' | 'RETIRO_EQUIPO' | 'CAMBIO_DOMICILIO' | 'CANCELACION_SERVICIO' | 'OTRO'` — IsEnum(TipoDesinstalacionCliente)
    - `motivo`: `'VOLUNTARIA' | 'MORA' | 'CAMBIO_DOMICILIO' | 'MAL_SERVICIO' | 'FRAUDE' | 'FALLA_TECNICA' | 'CAMBIO_PROVEEDOR' | 'CLIENTE_NO_LOCALIZADO' | 'OTRO'` — IsEnum(MotivoDesinstalacionCliente)
    - `fechaProgramada`: `string` — IsDateString
    - `requiereRetiroEquipo?`: `boolean` — IsBoolean
    - `observaciones?`: `null | string` — IsString
    - `tecnicos?`: `({ tecnicoId?: null | number; rol?: 'RESPONSABLE' | 'APOYO' | 'SUPERVISOR' | 'COBRADOR' | 'OTRO'; esResponsable?: boolean; tiempoMinutos?: null | number; observaciones?: null | string; tecnicoNombreSnapshot?: null | s…` — IsArray, ValidateNested
- Responde: `{ tecnicos: ({ id: null | number; desinstalacionId: number; tecnicoId: null | number; rol: 'RESPONSABLE' | 'APOYO' | 'SUPERVISOR' | 'COBRADOR' | 'OTRO'; esResponsable: boolean; tiempoMinutos: null | number; observaciones: null | string; tecnicoNombreSnapshot: null | string; creadoEn: null | ISO; actualizadoEn: null | ISO })[]; id: null | number; empresaId: number; clienteId: number; servicioInternetId: null | number; ticketId: null | number; accesoInternetId: null | number; solicitadoPorId: null | number; ejecutadoPorId: null | number; creadoPorId: null | number; tipo: 'COMPLETA' | 'PARCIAL' | 'RETIRO_EQUIPO' | 'CAMBIO_DOMICILIO' | 'CANCELACION_SERVICIO' | 'OTRO'; motivo: null | 'VOLUNTARIA' | 'MORA' | 'CAMBIO_DOMICILIO' | 'MAL_SERVICIO' | 'FRAUDE' | 'FALLA_TECNICA' | 'CAMBIO_PROVEEDOR' | 'CLIENTE_NO_LOCALIZADO' | 'OTRO'; estado: 'PROGRAMADA' | 'EN_PROCESO' | 'COMPLETADA' | 'CANCELADA' | 'FALLIDA'; fechaSolicitud: null | ISO; fechaProgramada: null | ISO; fechaInicio: null | ISO; fechaFinalizacion: null | ISO; fechaCancelacion: null | ISO; requiereRetiroEquipo: boolean; equipoRecuperado: boolean; costos: { saldoClienteAlMomento: number; costoDesinstalacion: number; costoTransporte: number; costoManoObra: number; costoOtros: number }; direccionServicio: null | string; referenciaUbicacion: null | string; latitud: null | number; longitud: null | number; firmadoPor: null | string; dpiFirmante: null | string; conforme: null | boolean; observaciones: null | string; resultado: null | string; metadata: null | {}; creadoEn: null | ISO; actualizadoEn: null | ISO }`

### GET /cliente-desinstalaciones

- Acceso: cualquier sesión
- Query `FiltrarClienteDesinstalacionesDto`:
    - `accesoInternetId?`: `number` — IsInt, Min(1)
    - `page?`: `number` — IsInt, Min(1), transforma
    - `limit?`: `number` — IsInt, Min(1), transforma
    - `empresaId?`: `number` — IsInt, Min(1), transforma
    - `clienteId?`: `number` — IsInt, Min(1), transforma
    - `solicitadoPorId?`: `number` — IsInt, Min(1), transforma
    - `servicioInternetId?`: `number` — IsInt, Min(1), transforma
    - `ticketId?`: `number` — IsInt, Min(1), transforma
    - `ejecutadoPorId?`: `number` — IsInt, Min(1), transforma
    - `creadoPorId?`: `number` — IsInt, Min(1), transforma
    - `estado?`: `'PROGRAMADA' | 'EN_PROCESO' | 'COMPLETADA' | 'CANCELADA' | 'FALLIDA'` — IsEnum(EstadoDesinstalacionCliente)
    - `tipo?`: `'COMPLETA' | 'PARCIAL' | 'RETIRO_EQUIPO' | 'CAMBIO_DOMICILIO' | 'CANCELACION_SERVICIO' | 'OTRO'` — IsEnum(TipoDesinstalacionCliente)
    - `motivo?`: `'VOLUNTARIA' | 'MORA' | 'CAMBIO_DOMICILIO' | 'MAL_SERVICIO' | 'FRAUDE' | 'FALLA_TECNICA' | 'CAMBIO_PROVEEDOR' | 'CLIENTE_NO_LOCALIZADO' | 'OTRO'` — IsEnum(MotivoDesinstalacionCliente)
    - `fechaProgramadaDesde?`: `string` — IsDateString
    - `fechaProgramadaHasta?`: `string` — IsDateString
    - `fechaFinalizacionDesde?`: `string` — IsDateString
    - `fechaFinalizacionHasta?`: `string` — IsDateString
    - `search?`: `string` — IsString
- Responde: `{ data: ({ cliente: { id: number; nombre: string; apellidos: null | string; telefono: null | string; dpi: null | string; direccion: null | string }; servicioInternet: null | { id: number; nombre: string; velocidad: null | string; precio: number }; ticket: null | { id: number; titulo: null | string; descripcion: null | string; estado: string; prioridad: string; fechaApertura: ISO; fechaCierre: null | ISO }; solicitadoPor: null | { id: number; nombre: string; correo: string; telefono: null | string; activo: boolean; avatarUrl: null | string }; ejecutadoPor: null | { id: number; nombre: string; correo: string; telefono: null | string; activo: boolean; avatarUrl: null | string }; creadoPor: null | { id: number; nombre: string; correo: string; telefono: null | string; activo: boolean; avatarUrl: null | string }; accesoInternet: null | { id: number; clienteId: number; servicioInternetId: null | number; tecnologia: string; metodoAutenticacion: string; estado: string; activadoEn: null | ISO; suspendidoEn: null | ISO; dadoDeBajaEn: null | ISO; creadoEn: ISO; actualizadoEn: ISO; cuentaPppoe: null | { id: number; usuario: string; estado: string; perfilHomologacionId: number; generadoEn: ISO; secretCreadoEn: null | ISO; activadoEn: null | ISO; suspendidoEn: null | ISO; eliminadoEn: null | ISO; ultimaSincronizacionEn: null | ISO; ultimoError: null | string } }; tecnicoResponsable: null | { asignacionId: number; tecnicoId: null | number; nombre: string; avatarUrl: null | string }; ultimaAutorizacion: null | { id: number; estado: string; motivoSolicitud: null | string; comentarioAutorizador: null | string; fechaSolicitud: ISO; fechaRespuesta: null | ISO; solicitadoPor: null | { id: number; nombre: string; correo: string; telefono: null | string; activo: boolean; avatarUrl: null | stri…`

### GET /cliente-desinstalaciones/contadores

- Acceso: cualquier sesión
- Query `ContarClienteDesinstalacionesQueryDto`:
    - `search?`: `string` — IsString
    - `servicioInternetId?`: `number` — IsInt, Min(1), transforma
    - `clienteId?`: `number` — IsInt, Min(1), transforma
    - `accesoInternetId?`: `number` — IsInt, Min(1)
    - `creadoPorId?`: `number` — IsInt, Min(1), transforma
    - `ticketId?`: `number` — IsInt, Min(1), transforma
    - `motivo?`: `'VOLUNTARIA' | 'MORA' | 'CAMBIO_DOMICILIO' | 'MAL_SERVICIO' | 'FRAUDE' | 'FALLA_TECNICA' | 'CAMBIO_PROVEEDOR' | 'CLIENTE_NO_LOCALIZADO' | 'OTRO'` — IsEnum(MotivoDesinstalacionCliente)
    - `tipo?`: `'COMPLETA' | 'PARCIAL' | 'RETIRO_EQUIPO' | 'CAMBIO_DOMICILIO' | 'CANCELACION_SERVICIO' | 'OTRO'` — IsEnum(TipoDesinstalacionCliente)
    - `fechaProgramadaDesde?`: `string` — IsDateString
    - `fechaProgramadaHasta?`: `string` — IsDateString
    - `fechaFinalizacionDesde?`: `string` — IsDateString
    - `fechaFinalizacionHasta?`: `string` — IsDateString
    - `solicitadoPorId?`: `number` — IsInt, Min(1), transforma
    - `ejecutadoPorId?`: `number` — IsInt, Min(1), transforma
- Responde: `{ porEstado: { PROGRAMADA: number; EN_PROCESO: number; COMPLETADA: number; CANCELADA: number; FALLIDA: number }; total: number }`

### GET /cliente-desinstalaciones/contexto-creacion/:clienteId

- Acceso: cualquier sesión
- Ruta `clienteId`: `number`
- Responde: `{ cliente: { id: number; nombre: string; apellidos: null | string; telefono: null | string; dpi: null | string; direccion: null | string }; accesos: ({ id: number; servicioInternetId: null | number; tecnologia: string; metodoAutenticacion: string; estado: string; activadoEn: null | ISO; suspendidoEn: null | ISO; dadoDeBajaEn: null | ISO; servicioInternet: null | { id: number; nombre: string; velocidad: null | string; precio: number }; cuentaPppoe: null | { id: number; usuario: string; estado: string; perfilHomologacionId: number } })[]; tickets: ({ id: number; titulo: null | string; descripcion: null | string; estado: string; prioridad: string; fechaApertura: ISO; fechaCierre: null | ISO })[] }`

### GET /cliente-desinstalaciones/:id

- Acceso: cualquier sesión
- Ruta `id`: `number`
- Responde: `{ bajaConfirmada: boolean; acciones: { editar: { habilitada: boolean; motivo: null | string }; reprogramar: { habilitada: boolean; motivo: null | string }; completar: { habilitada: boolean; motivo: null | string }; cancelar: { habilitada: boolean; motivo: null | string }; subirEvidencia: { habilitada: boolean; motivo: null | string }; editarCostos: { habilitada: boolean; motivo: null | string }; gestionarTecnicos: { habilitada: boolean; motivo: null | string }; solicitarAutorizacion: { habilitada: boolean; motivo: null | string }; aprobar: { habilitada: boolean; motivo: null | string }; rechazar: { habilitada: boolean; motivo: null | string }; fallar: { habilitada: boolean; motivo: null | string } }; tecnicos: ({ id: number; desinstalacionId: number; tecnicoId: null | number; rol: string; esResponsable: boolean; tiempoMinutos: null | number; observaciones: null | string; tecnicoNombreSnapshot: null | string; creadoEn: ISO; actualizadoEn: ISO; tecnico: null | { id: number; nombre: string; correo: string; telefono: null | string; activo: boolean; avatarUrl: null | string } })[]; evidencias: ({ id: number; desinstalacionId: number; mediaId: number; tipo: string; descripcion: null | string; orden: number; creadoEn: ISO; media: { id: number; categoria: string; tipo: string; estado: string; cdnUrl: null | string; mimeType: null | string; extension: null | string; tamanioBytes: null | string; ancho: null | number; alto: null | number; titulo: null | string; descripcion: null | string; tomadoEn: null | ISO; creadoEn: ISO } })[]; equipos: ({ id: number; desinstalacionId: number; productoId: null | number; serialProductoId: null | number; movimientoInventarioId: null | number; bodegaDestinoId: null | number; accesoEquipoId: null | number; descripcion: null | string; cantidad: num…`

### PATCH /cliente-desinstalaciones/:id

- Acceso: Roles: ROLES_OFICINA
- Ruta `id`: `number`
- Body `ActualizarClienteDesinstalacionDto`:
    - `accesoInternetId?`: `null | number` — IsInt, Min(1)
    - `servicioInternetId?`: `null | number` — IsInt, Min(1)
    - `ticketId?`: `null | number` — IsInt, Min(1)
    - `solicitadoPorId?`: `null | number` — IsInt, Min(1)
    - `ejecutadoPorId?`: `null | number` — IsInt, Min(1)
    - `tipo?`: `'COMPLETA' | 'PARCIAL' | 'RETIRO_EQUIPO' | 'CAMBIO_DOMICILIO' | 'CANCELACION_SERVICIO' | 'OTRO'` — IsEnum(TipoDesinstalacionCliente)
    - `motivo?`: `null | 'VOLUNTARIA' | 'MORA' | 'CAMBIO_DOMICILIO' | 'MAL_SERVICIO' | 'FRAUDE' | 'FALLA_TECNICA' | 'CAMBIO_PROVEEDOR' | 'CLIENTE_NO_LOCALIZADO' | 'OTRO'` — IsEnum(MotivoDesinstalacionCliente)
    - `fechaProgramada?`: `null | string` — IsDateString
    - `requiereRetiroEquipo?`: `boolean` — IsBoolean
    - `direccionServicio?`: `null | string` — IsString
    - `referenciaUbicacion?`: `null | string` — IsString
    - `latitud?`: `null | number` — IsNumber
    - `longitud?`: `null | number` — IsNumber
    - `observaciones?`: `null | string` — IsString
- Responde: `{ id: null | number; empresaId: number; clienteId: number; servicioInternetId: null | number; ticketId: null | number; accesoInternetId: null | number; solicitadoPorId: null | number; ejecutadoPorId: null | number; creadoPorId: null | number; tipo: 'COMPLETA' | 'PARCIAL' | 'RETIRO_EQUIPO' | 'CAMBIO_DOMICILIO' | 'CANCELACION_SERVICIO' | 'OTRO'; motivo: null | 'VOLUNTARIA' | 'MORA' | 'CAMBIO_DOMICILIO' | 'MAL_SERVICIO' | 'FRAUDE' | 'FALLA_TECNICA' | 'CAMBIO_PROVEEDOR' | 'CLIENTE_NO_LOCALIZADO' | 'OTRO'; estado: 'PROGRAMADA' | 'EN_PROCESO' | 'COMPLETADA' | 'CANCELADA' | 'FALLIDA'; fechaSolicitud: null | ISO; fechaProgramada: null | ISO; fechaInicio: null | ISO; fechaFinalizacion: null | ISO; fechaCancelacion: null | ISO; requiereRetiroEquipo: boolean; equipoRecuperado: boolean; costos: { saldoClienteAlMomento: number; costoDesinstalacion: number; costoTransporte: number; costoManoObra: number; costoOtros: number }; direccionServicio: null | string; referenciaUbicacion: null | string; latitud: null | number; longitud: null | number; firmadoPor: null | string; dpiFirmante: null | string; conforme: null | boolean; observaciones: null | string; resultado: null | string; metadata: null | {}; creadoEn: null | ISO; actualizadoEn: null | ISO }`

### PATCH /cliente-desinstalaciones/:id/reprogramar

- Acceso: Roles: ROLES_OFICINA, ROLES_TECNICO
- Ruta `id`: `number`
- Body `ReprogramarClienteDesinstalacionDto`:
    - `fechaProgramada`: `string` — IsDateString
    - `motivo?`: `null | 'VOLUNTARIA' | 'MORA' | 'CAMBIO_DOMICILIO' | 'MAL_SERVICIO' | 'FRAUDE' | 'FALLA_TECNICA' | 'CAMBIO_PROVEEDOR' | 'CLIENTE_NO_LOCALIZADO' | 'OTRO'` — IsEnum(MotivoDesinstalacionCliente)
    - `observaciones?`: `null | string` — IsString
- Responde: `{ id: null | number; empresaId: number; clienteId: number; servicioInternetId: null | number; ticketId: null | number; accesoInternetId: null | number; solicitadoPorId: null | number; ejecutadoPorId: null | number; creadoPorId: null | number; tipo: 'COMPLETA' | 'PARCIAL' | 'RETIRO_EQUIPO' | 'CAMBIO_DOMICILIO' | 'CANCELACION_SERVICIO' | 'OTRO'; motivo: null | 'VOLUNTARIA' | 'MORA' | 'CAMBIO_DOMICILIO' | 'MAL_SERVICIO' | 'FRAUDE' | 'FALLA_TECNICA' | 'CAMBIO_PROVEEDOR' | 'CLIENTE_NO_LOCALIZADO' | 'OTRO'; estado: 'PROGRAMADA' | 'EN_PROCESO' | 'COMPLETADA' | 'CANCELADA' | 'FALLIDA'; fechaSolicitud: null | ISO; fechaProgramada: null | ISO; fechaInicio: null | ISO; fechaFinalizacion: null | ISO; fechaCancelacion: null | ISO; requiereRetiroEquipo: boolean; equipoRecuperado: boolean; costos: { saldoClienteAlMomento: number; costoDesinstalacion: number; costoTransporte: number; costoManoObra: number; costoOtros: number }; direccionServicio: null | string; referenciaUbicacion: null | string; latitud: null | number; longitud: null | number; firmadoPor: null | string; dpiFirmante: null | string; conforme: null | boolean; observaciones: null | string; resultado: null | string; metadata: null | {}; creadoEn: null | ISO; actualizadoEn: null | ISO }`

### PATCH /cliente-desinstalaciones/:id/costos

- Acceso: Roles: ROLES_OFICINA
- Ruta `id`: `number`
- Body `ActualizarCostosDesinstalacionDto`:
    - `saldoClienteAlMomento?`: `number` — IsNumber, Min(0)
    - `costoDesinstalacion?`: `number` — IsNumber, Min(0)
    - `costoTransporte?`: `number` — IsNumber, Min(0)
    - `costoManoObra?`: `number` — IsNumber, Min(0)
    - `costoOtros?`: `number` — IsNumber, Min(0)
- Responde: `{ id: null | number; empresaId: number; clienteId: number; servicioInternetId: null | number; ticketId: null | number; accesoInternetId: null | number; solicitadoPorId: null | number; ejecutadoPorId: null | number; creadoPorId: null | number; tipo: 'COMPLETA' | 'PARCIAL' | 'RETIRO_EQUIPO' | 'CAMBIO_DOMICILIO' | 'CANCELACION_SERVICIO' | 'OTRO'; motivo: null | 'VOLUNTARIA' | 'MORA' | 'CAMBIO_DOMICILIO' | 'MAL_SERVICIO' | 'FRAUDE' | 'FALLA_TECNICA' | 'CAMBIO_PROVEEDOR' | 'CLIENTE_NO_LOCALIZADO' | 'OTRO'; estado: 'PROGRAMADA' | 'EN_PROCESO' | 'COMPLETADA' | 'CANCELADA' | 'FALLIDA'; fechaSolicitud: null | ISO; fechaProgramada: null | ISO; fechaInicio: null | ISO; fechaFinalizacion: null | ISO; fechaCancelacion: null | ISO; requiereRetiroEquipo: boolean; equipoRecuperado: boolean; costos: { saldoClienteAlMomento: number; costoDesinstalacion: number; costoTransporte: number; costoManoObra: number; costoOtros: number }; direccionServicio: null | string; referenciaUbicacion: null | string; latitud: null | number; longitud: null | number; firmadoPor: null | string; dpiFirmante: null | string; conforme: null | boolean; observaciones: null | string; resultado: null | string; metadata: null | {}; creadoEn: null | ISO; actualizadoEn: null | ISO }`

### PATCH /cliente-desinstalaciones/:id/iniciar

- Acceso: Roles: ROLES_OFICINA, ROLES_TECNICO
- Ruta `id`: `number`
- Body `IniciarClienteDesinstalacionDto`:
    - `contrasenaActual`: `string` — IsString, MinLength(1), MaxLength(200)
    - `fechaInicio?`: `string` — IsDateString
- Responde: `{ id: null | number; empresaId: number; clienteId: number; servicioInternetId: null | number; ticketId: null | number; accesoInternetId: null | number; solicitadoPorId: null | number; ejecutadoPorId: null | number; creadoPorId: null | number; tipo: 'COMPLETA' | 'PARCIAL' | 'RETIRO_EQUIPO' | 'CAMBIO_DOMICILIO' | 'CANCELACION_SERVICIO' | 'OTRO'; motivo: null | 'VOLUNTARIA' | 'MORA' | 'CAMBIO_DOMICILIO' | 'MAL_SERVICIO' | 'FRAUDE' | 'FALLA_TECNICA' | 'CAMBIO_PROVEEDOR' | 'CLIENTE_NO_LOCALIZADO' | 'OTRO'; estado: 'PROGRAMADA' | 'EN_PROCESO' | 'COMPLETADA' | 'CANCELADA' | 'FALLIDA'; fechaSolicitud: null | ISO; fechaProgramada: null | ISO; fechaInicio: null | ISO; fechaFinalizacion: null | ISO; fechaCancelacion: null | ISO; requiereRetiroEquipo: boolean; equipoRecuperado: boolean; costos: { saldoClienteAlMomento: number; costoDesinstalacion: number; costoTransporte: number; costoManoObra: number; costoOtros: number }; direccionServicio: null | string; referenciaUbicacion: null | string; latitud: null | number; longitud: null | number; firmadoPor: null | string; dpiFirmante: null | string; conforme: null | boolean; observaciones: null | string; resultado: null | string; metadata: null | {}; creadoEn: null | ISO; actualizadoEn: null | ISO }`

### PATCH /cliente-desinstalaciones/:id/completar

- Acceso: Roles: ROLES_OFICINA, ROLES_TECNICO
- Ruta `id`: `number`
- Body `CompletarClienteDesinstalacionDto`:
    - `ejecutadoPorId?`: `number` — IsInt, Min(1)
    - `resultado?`: `null | string` — IsString
    - `observaciones?`: `null | string` — IsString
    - `fechaFinalizacion?`: `string` — IsDateString
    - `equipoRecuperado?`: `boolean` — IsBoolean
    - `conforme?`: `null | boolean` — IsBoolean
- Responde: `{ id: null | number; empresaId: number; clienteId: number; servicioInternetId: null | number; ticketId: null | number; accesoInternetId: null | number; solicitadoPorId: null | number; ejecutadoPorId: null | number; creadoPorId: null | number; tipo: 'COMPLETA' | 'PARCIAL' | 'RETIRO_EQUIPO' | 'CAMBIO_DOMICILIO' | 'CANCELACION_SERVICIO' | 'OTRO'; motivo: null | 'VOLUNTARIA' | 'MORA' | 'CAMBIO_DOMICILIO' | 'MAL_SERVICIO' | 'FRAUDE' | 'FALLA_TECNICA' | 'CAMBIO_PROVEEDOR' | 'CLIENTE_NO_LOCALIZADO' | 'OTRO'; estado: 'PROGRAMADA' | 'EN_PROCESO' | 'COMPLETADA' | 'CANCELADA' | 'FALLIDA'; fechaSolicitud: null | ISO; fechaProgramada: null | ISO; fechaInicio: null | ISO; fechaFinalizacion: null | ISO; fechaCancelacion: null | ISO; requiereRetiroEquipo: boolean; equipoRecuperado: boolean; costos: { saldoClienteAlMomento: number; costoDesinstalacion: number; costoTransporte: number; costoManoObra: number; costoOtros: number }; direccionServicio: null | string; referenciaUbicacion: null | string; latitud: null | number; longitud: null | number; firmadoPor: null | string; dpiFirmante: null | string; conforme: null | boolean; observaciones: null | string; resultado: null | string; metadata: null | {}; creadoEn: null | ISO; actualizadoEn: null | ISO }`

### PATCH /cliente-desinstalaciones/:id/cancelar

- Acceso: Roles: ROLES_OFICINA, ROLES_TECNICO
- Ruta `id`: `number`
- Body `CancelarClienteDesinstalacionDto`:
    - `motivo?`: `null | 'VOLUNTARIA' | 'MORA' | 'CAMBIO_DOMICILIO' | 'MAL_SERVICIO' | 'FRAUDE' | 'FALLA_TECNICA' | 'CAMBIO_PROVEEDOR' | 'CLIENTE_NO_LOCALIZADO' | 'OTRO'` — IsEnum(MotivoDesinstalacionCliente)
    - `observaciones?`: `null | string` — IsString
    - `fechaCancelacion?`: `string` — IsDateString
- Responde: `{ id: null | number; empresaId: number; clienteId: number; servicioInternetId: null | number; ticketId: null | number; accesoInternetId: null | number; solicitadoPorId: null | number; ejecutadoPorId: null | number; creadoPorId: null | number; tipo: 'COMPLETA' | 'PARCIAL' | 'RETIRO_EQUIPO' | 'CAMBIO_DOMICILIO' | 'CANCELACION_SERVICIO' | 'OTRO'; motivo: null | 'VOLUNTARIA' | 'MORA' | 'CAMBIO_DOMICILIO' | 'MAL_SERVICIO' | 'FRAUDE' | 'FALLA_TECNICA' | 'CAMBIO_PROVEEDOR' | 'CLIENTE_NO_LOCALIZADO' | 'OTRO'; estado: 'PROGRAMADA' | 'EN_PROCESO' | 'COMPLETADA' | 'CANCELADA' | 'FALLIDA'; fechaSolicitud: null | ISO; fechaProgramada: null | ISO; fechaInicio: null | ISO; fechaFinalizacion: null | ISO; fechaCancelacion: null | ISO; requiereRetiroEquipo: boolean; equipoRecuperado: boolean; costos: { saldoClienteAlMomento: number; costoDesinstalacion: number; costoTransporte: number; costoManoObra: number; costoOtros: number }; direccionServicio: null | string; referenciaUbicacion: null | string; latitud: null | number; longitud: null | number; firmadoPor: null | string; dpiFirmante: null | string; conforme: null | boolean; observaciones: null | string; resultado: null | string; metadata: null | {}; creadoEn: null | ISO; actualizadoEn: null | ISO }`

### PATCH /cliente-desinstalaciones/:id/fallar

- Acceso: Roles: ROLES_OFICINA, ROLES_TECNICO
- Ruta `id`: `number`
- Body `MarcarFallidaClienteDesinstalacionDto`:
    - `motivo?`: `null | 'VOLUNTARIA' | 'MORA' | 'CAMBIO_DOMICILIO' | 'MAL_SERVICIO' | 'FRAUDE' | 'FALLA_TECNICA' | 'CAMBIO_PROVEEDOR' | 'CLIENTE_NO_LOCALIZADO' | 'OTRO'` — IsEnum(MotivoDesinstalacionCliente)
    - `resultado?`: `null | string` — IsString
    - `observaciones?`: `null | string` — IsString
    - `fechaFinalizacion?`: `string` — IsDateString
- Responde: `{ id: null | number; empresaId: number; clienteId: number; servicioInternetId: null | number; ticketId: null | number; accesoInternetId: null | number; solicitadoPorId: null | number; ejecutadoPorId: null | number; creadoPorId: null | number; tipo: 'COMPLETA' | 'PARCIAL' | 'RETIRO_EQUIPO' | 'CAMBIO_DOMICILIO' | 'CANCELACION_SERVICIO' | 'OTRO'; motivo: null | 'VOLUNTARIA' | 'MORA' | 'CAMBIO_DOMICILIO' | 'MAL_SERVICIO' | 'FRAUDE' | 'FALLA_TECNICA' | 'CAMBIO_PROVEEDOR' | 'CLIENTE_NO_LOCALIZADO' | 'OTRO'; estado: 'PROGRAMADA' | 'EN_PROCESO' | 'COMPLETADA' | 'CANCELADA' | 'FALLIDA'; fechaSolicitud: null | ISO; fechaProgramada: null | ISO; fechaInicio: null | ISO; fechaFinalizacion: null | ISO; fechaCancelacion: null | ISO; requiereRetiroEquipo: boolean; equipoRecuperado: boolean; costos: { saldoClienteAlMomento: number; costoDesinstalacion: number; costoTransporte: number; costoManoObra: number; costoOtros: number }; direccionServicio: null | string; referenciaUbicacion: null | string; latitud: null | number; longitud: null | number; firmadoPor: null | string; dpiFirmante: null | string; conforme: null | boolean; observaciones: null | string; resultado: null | string; metadata: null | {}; creadoEn: null | ISO; actualizadoEn: null | ISO }`

### POST /cliente-desinstalaciones/:id/evidencias/upload

- Acceso: Roles: ROLES_OFICINA, ROLES_TECNICO
- Multipart: `FileInterceptor('file')`
- Ruta `id`: `number`
- Archivo `file`: `unknown`
- Body `SubirEvidenciaDesinstalacionDto`:
    - `tipo?`: `'ANTES' | 'DESPUES' | 'EQUIPO' | 'ROUTER' | 'ONU' | 'ANTENA' | 'CABLEADO' | 'UBICACION' | 'FIRMA' | 'BOLETA' | 'RECIBO' | 'DOCUMENTO' | 'OTRO'` — IsEnum(TipoEvidenciaClienteOperacion)
    - `descripcion?`: `null | string` — IsString, MaxLength(500)
    - `orden?`: `number` — transforma, IsInt, Min(0)
- Responde: `{ evidencia: { id: null | number; desinstalacionId: number; mediaId: number; tipo: 'ANTES' | 'DESPUES' | 'EQUIPO' | 'ROUTER' | 'ONU' | 'ANTENA' | 'CABLEADO' | 'UBICACION' | 'FIRMA' | 'BOLETA' | 'RECIBO' | 'DOCUMENTO' | 'OTRO'; descripcion: null | string; orden: number; creadoEn: ISO }; media: { id: number; cdnUrl: null | string; key: string; tipo: 'OTRO' | 'IMAGEN' | 'VIDEO' | 'DOCUMENTO' | 'AUDIO' } }`

### POST /cliente-desinstalaciones/:id/autorizaciones

- Acceso: Roles: ROLES_OFICINA
- Ruta `id`: `number`
- Body `SolicitarDesinstalacionAutorizacionDto`:
    - `motivoSolicitud?`: `null | string` — IsString
- Responde: `{ id: null | number; desinstalacionId: number; solicitadoPorId: null | number; autorizadoPorId: null | number; estado: 'PENDIENTE' | 'APROBADA' | 'RECHAZADA' | 'ANULADA'; motivoSolicitud: null | string; comentarioAutorizador: null | string; fechaSolicitud: null | ISO; fechaRespuesta: null | ISO }`

### POST /cliente-desinstalaciones/:id/tecnicos

- Acceso: Roles: ROLES_OFICINA
- Ruta `id`: `number`
- Body `AsignarTecnicoDesinstalacionDto`:
    - `tecnicoId?`: `null | number` — IsInt, Min(1)
    - `rol?`: `'RESPONSABLE' | 'APOYO' | 'SUPERVISOR' | 'COBRADOR' | 'OTRO'` — IsEnum(RolTecnicoOperacionCliente)
    - `esResponsable?`: `boolean` — IsBoolean
    - `tiempoMinutos?`: `null | number` — IsInt, Min(0)
    - `observaciones?`: `null | string` — IsString
    - `tecnicoNombreSnapshot?`: `null | string` — IsString
- Responde: `{ id: null | number; desinstalacionId: number; tecnicoId: null | number; rol: 'RESPONSABLE' | 'APOYO' | 'SUPERVISOR' | 'COBRADOR' | 'OTRO'; esResponsable: boolean; tiempoMinutos: null | number; observaciones: null | string; tecnicoNombreSnapshot: null | string; creadoEn: null | ISO; actualizadoEn: null | ISO }`

### GET /cliente-desinstalaciones/:id/tecnicos

- Acceso: cualquier sesión
- Ruta `id`: `number`
- Responde: `{ data: ({ id: null | number; desinstalacionId: number; tecnicoId: null | number; rol: 'RESPONSABLE' | 'APOYO' | 'SUPERVISOR' | 'COBRADOR' | 'OTRO'; esResponsable: boolean; tiempoMinutos: null | number; observaciones: null | string; tecnicoNombreSnapshot: null | string; creadoEn: null | ISO; actualizadoEn: null | ISO })[]; meta: { total: number } }`

### DELETE /cliente-desinstalaciones/:id/tecnicos/:tecnicoOperacionId

- Acceso: Roles: ROLES_OFICINA
- Ruta `id`: `number`
- Ruta `tecnicoOperacionId`: `number`
- Responde: `{ ok: boolean }`
