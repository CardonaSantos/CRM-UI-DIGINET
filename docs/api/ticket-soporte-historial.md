# ticket-soporte-historial

## `TicketSoporteHistorialController`

Código: `src/modules/ticket-soporte-historial/presentation/http/ticket-soporte-historial.controller.ts`

### GET /ticket-soporte-historial

- Acceso: cualquier sesión
- Query `ListarTicketSoporteHistorialQueryDto`:
    - `ticketId?`: `number` — IsInt, Min(1)
    - `usuarioId?`: `number` — IsInt, Min(1)
    - `tipo?`: `'CREADO' | 'ACTUALIZADO' | 'ESTADO_CAMBIADO' | 'PRIORIDAD_CAMBIADA' | 'ASIGNACION_CAMBIADA' | 'CANCELADO' | 'REABIERTO' | 'FIJADO' | 'DESFIJADO'` — IsEnum(TicketSoporteHistorialTipo)
    - `fechaDesde?`: `string` — IsDateString
    - `fechaHasta?`: `string` — IsDateString
    - `ordenDireccion?`: `'asc' | 'desc'` — IsIn(['asc', 'desc'])
    - `page?`: `number` — IsInt, Min(1)
    - `limit?`: `number` — IsInt, Min(1), Max(LIMITE_MAXIMO)
    - `search?`: `string` — Recortar, IsString, MaxLength(255)
    - `sortDir?`: `'asc' | 'desc'` — IsIn(['asc', 'desc'])
- Responde: `{ data: ({ id: number; ticketId: number; tipo: 'CREADO' | 'ACTUALIZADO' | 'ESTADO_CAMBIADO' | 'PRIORIDAD_CAMBIADA' | 'ASIGNACION_CAMBIADA' | 'CANCELADO' | 'REABIERTO' | 'FIJADO' | 'DESFIJADO'; descripcion: null | string; actor: { usuarioId: null | number; nombre: string }; creadoEn: string })[]; meta: { total: number; page: number; limit: number; totalPages: number } }`

### GET /ticket-soporte-historial/ticket/:ticketId

- Acceso: cualquier sesión
- Ruta `ticketId`: `number`
- Query `ListarTicketSoporteHistorialQueryDto`:
    - `ticketId?`: `number` — IsInt, Min(1)
    - `usuarioId?`: `number` — IsInt, Min(1)
    - `tipo?`: `'CREADO' | 'ACTUALIZADO' | 'ESTADO_CAMBIADO' | 'PRIORIDAD_CAMBIADA' | 'ASIGNACION_CAMBIADA' | 'CANCELADO' | 'REABIERTO' | 'FIJADO' | 'DESFIJADO'` — IsEnum(TicketSoporteHistorialTipo)
    - `fechaDesde?`: `string` — IsDateString
    - `fechaHasta?`: `string` — IsDateString
    - `ordenDireccion?`: `'asc' | 'desc'` — IsIn(['asc', 'desc'])
    - `page?`: `number` — IsInt, Min(1)
    - `limit?`: `number` — IsInt, Min(1), Max(LIMITE_MAXIMO)
    - `search?`: `string` — Recortar, IsString, MaxLength(255)
    - `sortDir?`: `'asc' | 'desc'` — IsIn(['asc', 'desc'])
- Responde: `{ data: ({ id: number; ticketId: number; tipo: 'CREADO' | 'ACTUALIZADO' | 'ESTADO_CAMBIADO' | 'PRIORIDAD_CAMBIADA' | 'ASIGNACION_CAMBIADA' | 'CANCELADO' | 'REABIERTO' | 'FIJADO' | 'DESFIJADO'; descripcion: null | string; actor: { usuarioId: null | number; nombre: string }; creadoEn: string })[]; meta: { total: number; page: number; limit: number; totalPages: number } }`

### GET /ticket-soporte-historial/:id

- Acceso: cualquier sesión
- Ruta `id`: `number`
- Responde: `{ id: number; ticketId: number; tipo: 'CREADO' | 'ACTUALIZADO' | 'ESTADO_CAMBIADO' | 'PRIORIDAD_CAMBIADA' | 'ASIGNACION_CAMBIADA' | 'CANCELADO' | 'REABIERTO' | 'FIJADO' | 'DESFIJADO'; descripcion: null | string; actor: { usuarioId: null | number; nombre: string }; creadoEn: string }`
