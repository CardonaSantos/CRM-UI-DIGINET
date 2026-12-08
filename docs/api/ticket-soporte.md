# ticket-soporte

## `ComentarioTicketController`

Código: `src/modules/ticket-soporte/presentation/http/comentario-ticket.controller.ts`

### POST /ticket-soporte/:ticketId/comentarios

- Acceso: cualquier sesión
- Multipart: `FilesInterceptor('imagenes', MAXIMO_IMAGENES * 2, { limits: { fileSize: MAXIMO_BYTES_IMAGEN + 2 * 1024 * 1024 }, })`
- Ruta `ticketId`: `number`
- Archivo `archivos`: `unknown[]`
- Body `ComentarTicketDto`:
    - `texto?`: `string` — IsString, MaxLength(2000)
- Responde: `{ comentarioId: number }`

### PATCH /ticket-soporte/:ticketId/comentarios/:comentarioId

- Acceso: cualquier sesión
- Ruta `ticketId`: `number`
- Ruta `comentarioId`: `number`
- Body `EditarComentarioTicketDto`:
    - `texto`: `string` — IsString, MaxLength(2000)
- Responde: `{ comentarioId: number }`

### DELETE /ticket-soporte/:ticketId/comentarios/:comentarioId/imagenes/:imagenId

- Acceso: cualquier sesión
- Ruta `ticketId`: `number`
- Ruta `comentarioId`: `number`
- Ruta `imagenId`: `number`
- Responde: `{ comentarioId: number; imagenId: number }`

### DELETE /ticket-soporte/:ticketId/comentarios/:comentarioId

- Acceso: cualquier sesión
- Ruta `ticketId`: `number`
- Ruta `comentarioId`: `number`
- Responde: `{ comentarioId: number }`

## `TicketBotController`

Código: `src/modules/ticket-soporte/presentation/http/ticket-bot.controller.ts`

### POST /crm-bot-functions/create-ticket

- Acceso: cualquier sesión
- Body `CrearTicketBotDto`:
    - `titulo`: `string` — IsString, IsNotEmpty, MaxLength(300)
    - `descripcion`: `string` — IsString, MaxLength(5000)
- Responde: `{ id: null | number; clienteId: null | number; empresaId: null | number; tecnicoId: null | number; creadoPorId: null | number; estado: 'NUEVO' | 'ABIERTA' | 'EN_PROCESO' | 'PENDIENTE' | 'PENDIENTE_CLIENTE' | 'PENDIENTE_TECNICO' | 'PENDIENTE_REVISION' | 'RESUELTA' | 'CERRADO' | 'ARCHIVADA' | 'CANCELADA'; prioridad: 'BAJA' | 'MEDIA' | 'ALTA' | 'URGENTE'; titulo: null | string; descripcion: null | string; fechaCierre: null | string; fechaApertura: string; fechaAsignacion: null | string; fechaInicioAtencion: null | string; fechaResolucionTecnico: null | string; creadoEn: string; actualizadoEn: string; fijado: boolean }`

## `TicketEtiquetaController`

Código: `src/modules/ticket-soporte/presentation/http/ticket-etiqueta.controller.ts`

### GET /ticket-etiqueta

- Acceso: cualquier sesión
- Query `ListarCatalogoTicketQueryDto`:
    - `sortBy?`: `'nombre' | 'creadoEn'` — IsEnum(OrdenCatalogoTicket)
    - `page?`: `number` — IsInt, Min(1)
    - `limit?`: `number` — IsInt, Min(1), Max(LIMITE_MAXIMO)
    - `search?`: `string` — Recortar, IsString, MaxLength(255)
    - `sortDir?`: `'asc' | 'desc'` — IsIn(['asc', 'desc'])
- Responde: `{ data: ({ id: number; nombre: string; tickets: number; creadoEn: null | string })[]; meta: { total: number; page: number; limit: number; totalPages: number } }`

### POST /ticket-etiqueta

- Acceso: cualquier sesión
- Body `GuardarEtiquetaTicketDto`:
    - `nombre`: `string` — IsString, IsNotEmpty, MaxLength(60)
- Responde: `{ id: number; nombre: string }`

### PATCH /ticket-etiqueta/:etiquetaId

- Acceso: cualquier sesión
- Ruta `etiquetaId`: `number`
- Body `GuardarEtiquetaTicketDto`:
    - `nombre`: `string` — IsString, IsNotEmpty, MaxLength(60)
- Responde: `{ id: number; nombre: string }`

### DELETE /ticket-etiqueta/:etiquetaId

- Acceso: cualquier sesión
- Ruta `etiquetaId`: `number`
- Responde: `{ etiquetaId: number }`

## `TicketSolucionController`

Código: `src/modules/ticket-soporte/presentation/http/ticket-solucion.controller.ts`

### GET /ticket-solucion

- Acceso: cualquier sesión
- Query `ListarCatalogoTicketQueryDto`:
    - `sortBy?`: `'nombre' | 'creadoEn'` — IsEnum(OrdenCatalogoTicket)
    - `page?`: `number` — IsInt, Min(1)
    - `limit?`: `number` — IsInt, Min(1), Max(LIMITE_MAXIMO)
    - `search?`: `string` — Recortar, IsString, MaxLength(255)
    - `sortDir?`: `'asc' | 'desc'` — IsIn(['asc', 'desc'])
- Responde: `{ data: ({ id: number; nombre: string; descripcion: null | string; tickets: number; creadoEn: string })[]; meta: { total: number; page: number; limit: number; totalPages: number } }`

### POST /ticket-solucion

- Acceso: cualquier sesión
- Body `CrearSolucionTicketDto`:
    - `nombre`: `string` — IsString, IsNotEmpty, MaxLength(120)
    - `descripcion?`: `null | string` — IsString, MaxLength(500)
- Responde: `{ id: number; nombre: string; descripcion: null | string }`

### PATCH /ticket-solucion/:solucionId

- Acceso: cualquier sesión
- Ruta `solucionId`: `number`
- Body `ActualizarSolucionTicketDto`:
    - `nombre?`: `string` — IsString, IsNotEmpty, MaxLength(120)
    - `descripcion?`: `null | string` — IsString, MaxLength(500)
- Responde: `{ id: number; nombre: string; descripcion: null | string }`

### DELETE /ticket-solucion/:solucionId

- Acceso: cualquier sesión
- Ruta `solucionId`: `number`
- Responde: `{ solucionId: number }`

## `TicketSoporteController`

Código: `src/modules/ticket-soporte/presentation/http/ticket-soporte.controller.ts`

### POST /ticket-soporte

- Acceso: cualquier sesión
- Body `CrearTicketDto`:
    - `titulo`: `string` — IsString, IsNotEmpty, MaxLength(300)
    - `descripcion?`: `null | string` — IsString, MaxLength(5000)
    - `clienteId?`: `null | number` — IsInt, Min(1)
    - `prioridad?`: `'BAJA' | 'MEDIA' | 'ALTA' | 'URGENTE'` — IsEnum(PrioridadTicket)
    - `tecnicoId?`: `null | number` — IsInt, Min(1)
    - `apoyoIds?`: `number[]` — IsArray, IsInt, Min(1)
    - `etiquetaIds?`: `number[]` — IsArray, IsInt, Min(1)
    - `fijado?`: `boolean` — IsBoolean
    - `telefonoTemporal?`: `null | string` — IsString, MaxLength(30)
- Responde: `{ ticketId: number; estado: 'ABIERTA' | 'EN_PROCESO' | 'EN_REVISION' | 'RESUELTA' | 'CANCELADA' }`

### GET /ticket-soporte

- Acceso: cualquier sesión
- Query `ListarTicketsQueryDto`:
    - `bandeja?`: `'ACTIVOS' | 'ABIERTOS' | 'EN_PROCESO' | 'EN_REVISION' | 'RESUELTOS' | 'CANCELADOS' | 'TODOS'` — IsEnum(BandejaTicket)
    - `sortBy?`: `'apertura' | 'resolucion' | 'prioridad' | 'actividad'` — IsEnum(OrdenTicket)
    - `tecnicoIds?`: `number[]` — ComoArregloDeNumeros, IsInt, Min(1)
    - `sinTecnico?`: `boolean` — ComoBooleano, IsBoolean
    - `sectorIds?`: `number[]` — ComoArregloDeNumeros, IsInt, Min(1)
    - `etiquetaIds?`: `number[]` — ComoArregloDeNumeros, IsInt, Min(1)
    - `prioridades?`: `('BAJA' | 'MEDIA' | 'ALTA' | 'URGENTE')[]` — ComoArreglo, IsEnum(PrioridadTicket)
    - `clienteId?`: `number` — IsInt, Min(1)
    - `creadoPorId?`: `number` — IsInt, Min(1)
    - `creadoPorMi?`: `boolean` — ComoBooleano, IsBoolean
    - `asignadosAMi?`: `boolean` — ComoBooleano, IsBoolean
    - `fechaDe?`: `'APERTURA' | 'RESOLUCION'` — IsEnum(CampoFechaTicket)
    - `desde?`: `string` — Matches(FECHA), IsDateString
    - `hasta?`: `string` — Matches(FECHA), IsDateString
    - `page?`: `number` — IsInt, Min(1)
    - `limit?`: `number` — IsInt, Min(1), Max(LIMITE_MAXIMO)
    - `search?`: `string` — Recortar, IsString, MaxLength(255)
    - `sortDir?`: `'asc' | 'desc'` — IsIn(['asc', 'desc'])
- Responde: `{ data: ({ id: number; titulo: null | string; descripcion: null | string; estado: 'ABIERTA' | 'EN_PROCESO' | 'EN_REVISION' | 'RESUELTA' | 'CANCELADA'; prioridad: 'BAJA' | 'MEDIA' | 'ALTA' | 'URGENTE'; fijado: boolean; cliente: null | { id: number; nombre: string; telefono: null | string; direccion: null | string; sector: null | { id: number; nombre: string }; ubicacion: null | { latitud: number; longitud: number } }; tecnico: null | { avatarUrl: null | string; id: number; nombre: string }; apoyos: ({ avatarUrl: null | string; id: number; nombre: string })[]; etiquetas: { id: number; nombre: string }[]; creadoPor: null | { id: number; nombre: string }; abiertoEn: string; cerradoEn: null | string; ultimaActividadEn: string; totalComentarios: number; totalImagenes: number })[]; meta: { total: number; page: number; limit: number; totalPages: number } }`

### GET /ticket-soporte/contadores

- Acceso: cualquier sesión
- Query `ListarTicketsQueryDto`:
    - `bandeja?`: `'ACTIVOS' | 'ABIERTOS' | 'EN_PROCESO' | 'EN_REVISION' | 'RESUELTOS' | 'CANCELADOS' | 'TODOS'` — IsEnum(BandejaTicket)
    - `sortBy?`: `'apertura' | 'resolucion' | 'prioridad' | 'actividad'` — IsEnum(OrdenTicket)
    - `tecnicoIds?`: `number[]` — ComoArregloDeNumeros, IsInt, Min(1)
    - `sinTecnico?`: `boolean` — ComoBooleano, IsBoolean
    - `sectorIds?`: `number[]` — ComoArregloDeNumeros, IsInt, Min(1)
    - `etiquetaIds?`: `number[]` — ComoArregloDeNumeros, IsInt, Min(1)
    - `prioridades?`: `('BAJA' | 'MEDIA' | 'ALTA' | 'URGENTE')[]` — ComoArreglo, IsEnum(PrioridadTicket)
    - `clienteId?`: `number` — IsInt, Min(1)
    - `creadoPorId?`: `number` — IsInt, Min(1)
    - `creadoPorMi?`: `boolean` — ComoBooleano, IsBoolean
    - `asignadosAMi?`: `boolean` — ComoBooleano, IsBoolean
    - `fechaDe?`: `'APERTURA' | 'RESOLUCION'` — IsEnum(CampoFechaTicket)
    - `desde?`: `string` — Matches(FECHA), IsDateString
    - `hasta?`: `string` — Matches(FECHA), IsDateString
    - `page?`: `number` — IsInt, Min(1)
    - `limit?`: `number` — IsInt, Min(1), Max(LIMITE_MAXIMO)
    - `search?`: `string` — Recortar, IsString, MaxLength(255)
    - `sortDir?`: `'asc' | 'desc'` — IsIn(['asc', 'desc'])
- Responde: `{ activos: number; abiertos: number; enProceso: number; enRevision: number; resueltos: number; cancelados: number; todos: number }`

### GET /ticket-soporte/opciones-filtro

- Acceso: cualquier sesión
- Responde: `{ tecnicos: { rol: string; id: number; nombre: string }[]; sectores: { municipio: string; id: number; nombre: string }[]; etiquetas: { id: number; nombre: string }[]; soluciones: ({ descripcion: null | string; id: number; nombre: string })[] }`

### GET /ticket-soporte/:ticketId

- Acceso: cualquier sesión
- Ruta `ticketId`: `number`
- Responde: `{ cliente: null | { telefonoReferencia: null | string; municipio: null | string; departamento: null | string; observaciones: null | string; archivos: ({ id: number; url: string; titulo: null | string; descripcion: null | string; creadoEn: string })[]; id: number; nombre: string; telefono: null | string; direccion: null | string; sector: null | { id: number; nombre: string }; ubicacion: null | { latitud: number; longitud: number } }; descripcion: null | string; fechas: { asignadoEn: null | string; iniciadoEn: null | string; entregadoEn: null | string }; cancelacion: null | { fecha: string; motivo: null | string; por: null | { id: number; nombre: string } }; resumen: null | { solucion: null | { id: number; nombre: string }; resueltoComo: null | string; notasInternas: null | string; tiempoTotalMinutos: null | number; tiempoTecnicoMinutos: null | number; numeroReaperturas: number }; tiempoTrabajado: { minutos: null | number; corriendoDesde: null | string }; acciones: ('INICIAR' | 'ENVIAR_REVISION' | 'DEVOLVER' | 'RESOLVER' | 'CANCELAR' | 'REABRIR')[]; puedeEditar: boolean; puedeAsignar: boolean; id: number; titulo: null | string; estado: 'ABIERTA' | 'EN_PROCESO' | 'EN_REVISION' | 'RESUELTA' | 'CANCELADA'; prioridad: 'BAJA' | 'MEDIA' | 'ALTA' | 'URGENTE'; fijado: boolean; tecnico: null | { avatarUrl: null | string; id: number; nombre: string }; apoyos: ({ avatarUrl: null | string; id: number; nombre: string })[]; etiquetas: { id: number; nombre: string }[]; creadoPor: null | { id: number; nombre: string }; abiertoEn: string; cerradoEn: null | string; ultimaActividadEn: string; totalComentarios: number; totalImagenes: number }`

### GET /ticket-soporte/:ticketId/actividad

- Acceso: cualquier sesión
- Ruta `ticketId`: `number`
- Query `ListarActividadTicketQueryDto`:
    - `page?`: `number` — IsInt, Min(1)
    - `limit?`: `number` — IsInt, Min(1), Max(LIMITE_MAXIMO)
    - `search?`: `string` — Recortar, IsString, MaxLength(255)
    - `sortDir?`: `'asc' | 'desc'` — IsIn(['asc', 'desc'])
- Responde: `{ data: ({ evento: string; texto: null | string; id: number; fecha: string; autor: { id: null | number; nombre: string; avatarUrl: null | string }; puedeEditar: boolean; puedeEliminar: boolean; tipo: 'EVENTO' } | { texto: string; editadoEn: null | string; imagenes: { id: number; url: string }[]; eliminado: null | { fecha: string; por: null | string }; id: number; fecha: string; autor: { id: null | number; nombre: string; avatarUrl: null | string }; puedeEditar: boolean; puedeEliminar: boolean; tipo: 'COMENTARIO' })[]; meta: { total: number; page: number; limit: number; totalPages: number } }`

### GET /ticket-soporte/:ticketId/boleta

- Acceso: cualquier sesión
- Ruta `ticketId`: `number`
- Responde: `{ ticketId: number; titulo: null | string; descripcion: null | string; estado: 'ABIERTA' | 'EN_PROCESO' | 'EN_REVISION' | 'RESUELTA' | 'CANCELADA'; prioridad: 'BAJA' | 'MEDIA' | 'ALTA' | 'URGENTE'; abiertoEn: string; cerradoEn: null | string; cliente: null | { id: number; nombre: string; telefono: null | string; direccion: null | string }; tecnico: null | { id: number; nombre: string }; empresa: null | { id: number; nombre: string; direccion: null | string; correo: null | string; telefono: null | string; pbx: null | string }; conformidad: null | { id: number; resultado: string; creadoEn: string; respondidoEn: null | string }; firmaCliente: null | { id: number; nombreFirmante: null | string; telefonoFirmante: null | string; usuarioFirmanteId: null | number; firmadoEn: string; url: null | string; mimeType: null | string }; firmaTecnico: null | { id: number; nombreFirmante: null | string; telefonoFirmante: null | string; usuarioFirmanteId: null | number; firmadoEn: string; url: null | string; mimeType: null | string }; generadaEn: string }`

### PATCH /ticket-soporte/:ticketId

- Acceso: Roles: ROLES_SIN_TECNICO
- Ruta `ticketId`: `number`
- Body `ActualizarTicketDto`:
    - `titulo?`: `string` — SiLlega, IsString, IsNotEmpty, MaxLength(300)
    - `descripcion?`: `null | string` — IsString, MaxLength(5000)
    - `prioridad?`: `'BAJA' | 'MEDIA' | 'ALTA' | 'URGENTE'` — SiLlega, IsEnum(PrioridadTicket)
    - `fijado?`: `boolean` — SiLlega, IsBoolean
    - `clienteId?`: `null | number` — IsInt, Min(1)
    - `tecnicoId?`: `null | number` — IsInt, Min(1)
    - `apoyoIds?`: `number[]` — SiLlega, IsArray, IsInt, Min(1)
    - `etiquetaIds?`: `number[]` — SiLlega, IsArray, IsInt, Min(1)
- Responde: `{ ticketId: number }`

### POST /ticket-soporte/:ticketId/iniciar

- Acceso: cualquier sesión
- Código: HttpStatus.OK
- Ruta `ticketId`: `number`
- Responde: `{ ticketId: number; estado: 'ABIERTA' | 'EN_PROCESO' | 'EN_REVISION' | 'RESUELTA' | 'CANCELADA' }`

### POST /ticket-soporte/:ticketId/enviar-revision

- Acceso: cualquier sesión
- Código: HttpStatus.OK
- Ruta `ticketId`: `number`
- Responde: `{ ticketId: number; estado: 'ABIERTA' | 'EN_PROCESO' | 'EN_REVISION' | 'RESUELTA' | 'CANCELADA' }`

### POST /ticket-soporte/:ticketId/devolver

- Acceso: Roles: ROLES_SIN_TECNICO
- Código: HttpStatus.OK
- Ruta `ticketId`: `number`
- Responde: `{ ticketId: number; estado: 'ABIERTA' | 'EN_PROCESO' | 'EN_REVISION' | 'RESUELTA' | 'CANCELADA' }`

### POST /ticket-soporte/:ticketId/resolver

- Acceso: Roles: ROLES_SIN_TECNICO
- Código: HttpStatus.OK
- Ruta `ticketId`: `number`
- Body `ResolverTicketDto`:
    - `solucionId?`: `null | number` — IsInt, Min(1)
    - `resueltoComo?`: `null | string` — IsString, MaxLength(500)
    - `notasInternas?`: `null | string` — IsString, MaxLength(1000)
- Responde: `{ ticketId: number; estado: 'ABIERTA' | 'EN_PROCESO' | 'EN_REVISION' | 'RESUELTA' | 'CANCELADA' }`

### POST /ticket-soporte/:ticketId/cancelar

- Acceso: Roles: ROLES_SIN_TECNICO
- Código: HttpStatus.OK
- Ruta `ticketId`: `number`
- Body `CancelarTicketDto`:
    - `motivo`: `string` — Recortar, IsString, IsNotEmpty, MaxLength(500)
- Responde: `{ ticketId: number; estado: 'ABIERTA' | 'EN_PROCESO' | 'EN_REVISION' | 'RESUELTA' | 'CANCELADA' }`

### POST /ticket-soporte/:ticketId/reabrir

- Acceso: Roles: ROLES_SIN_TECNICO
- Código: HttpStatus.OK
- Ruta `ticketId`: `number`
- Responde: `{ ticketId: number; estado: 'ABIERTA' | 'EN_PROCESO' | 'EN_REVISION' | 'RESUELTA' | 'CANCELADA' }`
