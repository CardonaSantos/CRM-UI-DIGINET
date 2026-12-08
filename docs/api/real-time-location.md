# real-time-location

## `RealTimeLocationController`

Código: `src/modules/real-time-location/presentation/http/real-time-location.controller.ts`

### POST /real-time-location/tracking/start

- Acceso: cualquier sesión
- Responde: `{ sesionTrackingId: number; asistenciaId: number; estado: 'ACTIVA' | 'FINALIZADA' | 'EXPIRADA'; iniciadoEn: string; ultimoHeartbeatEn: string }`

### GET /real-time-location/tracking/me

- Acceso: cualquier sesión
- Responde: `{ activo: boolean; sesionTrackingId: null | number; asistenciaId: null | number; estado: null | 'ACTIVA' | 'FINALIZADA' | 'EXPIRADA'; iniciadoEn: null | string; ultimoHeartbeatEn: null | string }`

### POST /real-time-location/tracking/location

- Acceso: cualquier sesión
- Body `RegistrarUbicacionTecnicoDto`:
    - `sesionTrackingId`: `number` — IsInt, Min(1)
    - `latitud`: `number` — IsNumber, Min(-90), Max(90)
    - `longitud`: `number` — IsNumber, Min(-180), Max(180)
    - `precision?`: `null | number` — IsNumber, Min(0)
    - `velocidad?`: `null | number` — IsNumber, Min(0)
    - `bateria?`: `null | number` — IsInt, Min(0), Max(100)
    - `capturadoEn`: `string` — IsDateString
- Responde: `{ ubicacionId: number; sesionTrackingId: number; estado: 'ACTIVA' | 'FINALIZADA' | 'EXPIRADA'; capturadoEn: string; recibidoEn: string; ultimoHeartbeatEn: string }`

### POST /real-time-location/tracking/:sesionTrackingId/finish

- Acceso: cualquier sesión
- Código: HttpStatus.OK
- Ruta `sesionTrackingId`: `number`
- Responde: `{ sesionTrackingId: number; asistenciaId: number; estado: 'ACTIVA' | 'FINALIZADA' | 'EXPIRADA'; iniciadoEn: string; finalizadoEn: string; ultimoHeartbeatEn: string; duracionMinutos: number; horaEntrada: string; horaSalida: string }`

### GET /real-time-location/tracking/realtime

- Acceso: cualquier sesión
- Responde: `({ tecnico: { id: number; nombre: string; telefono: null | string; rol: string; avatarUrl: null | string }; tracking: { sesionId: number; asistenciaId: number; minutosSesionActual: number; estado: 'ACTIVA' | 'FINALIZADA' | 'EXPIRADA'; iniciadoEn: string; ultimoHeartbeatEn: string }; jornada: { fecha: string; horaEntrada: string; horaSalida: string; sesionesTotal: number; sesionesFinalizadas: number; sesionesExpiradas: number; minutosTracking: number; minutosJornadaConfirmados: number; minutosSinTrackingConfirmados: number }; ubicacion: null | { latitud: number; longitud: number; precision: null | number; velocidad: null | number; bateria: null | number; capturadoEn: null | string; recibidoEn: string }; actividad: { ticketsEnProceso: ({ id: number; titulo: null | string; estado: string; prioridad: string })[] } })[]`

### GET /real-time-location/tracking/history

- Acceso: cualquier sesión
- Query `ListarHistorialTrackingQueryDto`:
    - `tecnicoId?`: `number` — IsInt, Min(1)
    - `fechaDesde?`: `string` — IsISO8601
    - `fechaHasta?`: `string` — IsISO8601
    - `estadoSesion?`: `'ACTIVA' | 'FINALIZADA' | 'EXPIRADA'` — IsEnum(EstadoTrackingTecnico)
    - `page?`: `number` — IsInt, Min(1)
    - `limit?`: `number` — IsInt, Min(1), Max(LIMITE_MAXIMO)
    - `search?`: `string` — Recortar, IsString, MaxLength(255)
    - `sortDir?`: `'asc' | 'desc'` — IsIn(['asc', 'desc'])
- Responde: `{ data: ({ asistenciaId: number; fecha: string; horaEntrada: string; horaSalida: null | string; tecnico: { activo: boolean; id: number; nombre: string; telefono: null | string; rol: string; avatarUrl: null | string }; asistencia: { minutosTarde: null | number; trabajoCompleto: boolean }; tracking: { sesionesTotal: number; sesionesFinalizadas: number; sesionesExpiradas: number; haySesionActiva: boolean; primeraActivacion: null | string; ultimaFinalizacion: null | string; ultimoHeartbeatEn: null | string; minutosTracking: number } })[]; meta: { total: number; page: number; limit: number; totalPages: number } }`

### GET /real-time-location/tracking/attendance/:asistenciaId

- Acceso: cualquier sesión
- Ruta `asistenciaId`: `number`
- Responde: `{ asistencia: { id: number; fecha: string; horaEntrada: string; horaSalida: null | string; minutosTarde: null | number; trabajoCompleto: boolean }; tecnico: { activo: boolean; id: number; nombre: string; telefono: null | string; rol: string; avatarUrl: null | string }; resumen: { sesionesTotal: number; sesionesFinalizadas: number; sesionesExpiradas: number; haySesionActiva: boolean; primeraActivacion: null | string; ultimaFinalizacion: null | string; ultimoHeartbeatEn: null | string; minutosTracking: number; minutosJornada: null | number; minutosSinTracking: null | number }; sesiones: ({ id: number; estado: 'ACTIVA' | 'FINALIZADA' | 'EXPIRADA'; iniciadoEn: string; finalizadoEn: null | string; ultimoHeartbeatEn: string; duracionMinutos: number; puntosRegistrados: number; bateriaInicial: null | number; bateriaFinal: null | number; primeraUbicacion: null | { latitud: number; longitud: number; capturadoEn: null | string }; ultimaUbicacion: null | { latitud: number; longitud: number; capturadoEn: null | string } })[] }`

### GET /real-time-location/tracking/attendance/:asistenciaId/locations

- Acceso: cualquier sesión
- Ruta `asistenciaId`: `number`
- Query `ListarUbicacionesTrackingQueryDto`:
    - `sesionTrackingId?`: `number` — IsInt, Min(1)
    - `page?`: `number` — IsInt, Min(1)
    - `limit?`: `number` — IsInt, Min(1), Max(LIMITE_MAXIMO_UBICACIONES)
- Responde: `{ data: ({ id: number; sesionTrackingId: null | number; latitud: number; longitud: number; precision: null | number; velocidad: null | number; bateria: null | number; capturadoEn: null | string; recibidoEn: string })[]; meta: { total: number; page: number; limit: number; totalPages: number } }`

## `UltimaUbicacionController`

Código: `src/modules/real-time-location/presentation/http/ultima-ubicacion.controller.ts`

### GET /real-time/last-locations

- Acceso: cualquier sesión
- Responde: `({ usuarioId: number; latitud: number; longitud: number; precision: null | number; velocidad: null | number; bateria: null | number; actualizadoEn: string; usuario: { nombre: string; rol: string; telefono: null | string; avatarUrl: null | string }; ticketsEnProceso: ({ id: number; titulo: null | string })[] })[]`
