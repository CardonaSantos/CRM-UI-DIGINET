# ticket-soporte-metrica

## `TicketMetaController`

Código: `src/modules/ticket-soporte-metrica/presentation/http/ticket-meta.controller.ts`

### POST /ticket-meta

- Acceso: Roles: ROLES_SIN_TECNICO
- Body `CrearMetaTicketDto`:
    - `tecnicoId`: `number` — IsInt, Min(1)
    - `fechaInicio`: `string` — Matches(FORMATO_FECHA)
    - `fechaFin`: `string` — Matches(FORMATO_FECHA)
    - `objetivo`: `number` — IsInt, Min(1), Max(OBJETIVO_MAXIMO)
    - `titulo?`: `null | string` — IsString, MaxLength(TITULO_MAXIMO)
- Responde: `{ id: number; titulo: null | string; tecnico: { id: number; nombre: string; activo: boolean; avatarUrl: null | string }; fechaInicio: string; fechaFin: string; objetivo: number; avance: number; faltantes: number; porcentaje: number; estado: 'PROGRAMADA' | 'EN_CURSO' | 'CUMPLIDA' | 'NO_CUMPLIDA' | 'CANCELADA'; diasTotales: number; diasTranscurridos: number; proyeccion: number; creadaEn: string; actualizadaEn: string }`

### GET /ticket-meta

- Acceso: Roles: ROLES_SIN_TECNICO
- Query `ListarMetasTicketQueryDto`:
    - `tecnicoId?`: `number` — IsInt, Min(1)
    - `estados?`: `('PROGRAMADA' | 'EN_CURSO' | 'CUMPLIDA' | 'NO_CUMPLIDA' | 'CANCELADA')[]` — ComoArreglo, IsEnum(EstadoMetaTicket)
    - `desde?`: `string` — Matches(FORMATO_FECHA)
    - `hasta?`: `string` — Matches(FORMATO_FECHA)
    - `sortBy?`: `'fechaInicio' | 'fechaFin' | 'tecnico' | 'avance'` — IsEnum(OrdenMetaTicket)
    - `page?`: `number` — IsInt, Min(1)
    - `limit?`: `number` — IsInt, Min(1), Max(LIMITE_MAXIMO)
    - `search?`: `string` — Recortar, IsString, MaxLength(255)
    - `sortDir?`: `'asc' | 'desc'` — IsIn(['asc', 'desc'])
- Responde: `{ data: ({ id: number; titulo: null | string; tecnico: { id: number; nombre: string; activo: boolean; avatarUrl: null | string }; fechaInicio: string; fechaFin: string; objetivo: number; avance: number; faltantes: number; porcentaje: number; estado: 'PROGRAMADA' | 'EN_CURSO' | 'CUMPLIDA' | 'NO_CUMPLIDA' | 'CANCELADA'; diasTotales: number; diasTranscurridos: number; proyeccion: number; creadaEn: string; actualizadaEn: string })[]; meta: { total: number; page: number; limit: number; totalPages: number } }`

### GET /ticket-meta/contadores

- Acceso: Roles: ROLES_SIN_TECNICO
- Query `ListarMetasTicketQueryDto`:
    - `tecnicoId?`: `number` — IsInt, Min(1)
    - `estados?`: `('PROGRAMADA' | 'EN_CURSO' | 'CUMPLIDA' | 'NO_CUMPLIDA' | 'CANCELADA')[]` — ComoArreglo, IsEnum(EstadoMetaTicket)
    - `desde?`: `string` — Matches(FORMATO_FECHA)
    - `hasta?`: `string` — Matches(FORMATO_FECHA)
    - `sortBy?`: `'fechaInicio' | 'fechaFin' | 'tecnico' | 'avance'` — IsEnum(OrdenMetaTicket)
    - `page?`: `number` — IsInt, Min(1)
    - `limit?`: `number` — IsInt, Min(1), Max(LIMITE_MAXIMO)
    - `search?`: `string` — Recortar, IsString, MaxLength(255)
    - `sortDir?`: `'asc' | 'desc'` — IsIn(['asc', 'desc'])
- Responde: `{ programadas: number; enCurso: number; cumplidas: number; noCumplidas: number; canceladas: number; todas: number }`

### GET /ticket-meta/:metaId

- Acceso: Roles: ROLES_SIN_TECNICO
- Ruta `metaId`: `number`
- Responde: `{ id: number; titulo: null | string; tecnico: { id: number; nombre: string; activo: boolean; avatarUrl: null | string }; fechaInicio: string; fechaFin: string; objetivo: number; avance: number; faltantes: number; porcentaje: number; estado: 'PROGRAMADA' | 'EN_CURSO' | 'CUMPLIDA' | 'NO_CUMPLIDA' | 'CANCELADA'; diasTotales: number; diasTranscurridos: number; proyeccion: number; creadaEn: string; actualizadaEn: string }`

### PATCH /ticket-meta/:metaId

- Acceso: Roles: ROLES_SIN_TECNICO
- Ruta `metaId`: `number`
- Body `ActualizarMetaTicketDto`:
    - `titulo?`: `null | string` — IsString, MaxLength(TITULO_MAXIMO)
    - `fechaInicio?`: `string` — Matches(FORMATO_FECHA)
    - `fechaFin?`: `string` — Matches(FORMATO_FECHA)
    - `objetivo?`: `number` — IsInt, Min(1), Max(OBJETIVO_MAXIMO)
- Responde: `{ id: number; titulo: null | string; tecnico: { id: number; nombre: string; activo: boolean; avatarUrl: null | string }; fechaInicio: string; fechaFin: string; objetivo: number; avance: number; faltantes: number; porcentaje: number; estado: 'PROGRAMADA' | 'EN_CURSO' | 'CUMPLIDA' | 'NO_CUMPLIDA' | 'CANCELADA'; diasTotales: number; diasTranscurridos: number; proyeccion: number; creadaEn: string; actualizadaEn: string }`

### POST /ticket-meta/:metaId/cancelar

- Acceso: Roles: ROLES_SIN_TECNICO
- Ruta `metaId`: `number`
- Responde: `{ id: number; titulo: null | string; tecnico: { id: number; nombre: string; activo: boolean; avatarUrl: null | string }; fechaInicio: string; fechaFin: string; objetivo: number; avance: number; faltantes: number; porcentaje: number; estado: 'PROGRAMADA' | 'EN_CURSO' | 'CUMPLIDA' | 'NO_CUMPLIDA' | 'CANCELADA'; diasTotales: number; diasTranscurridos: number; proyeccion: number; creadaEn: string; actualizadaEn: string }`

## `TicketMetricaController`

Código: `src/modules/ticket-soporte-metrica/presentation/http/ticket-metrica.controller.ts`

### GET /ticket-metrica/resumen

- Acceso: Roles: ROLES_SIN_TECNICO
- Query `MetricaMesQueryDto`:
    - `mes?`: `string` — Matches(/^\d{4}-(0[1-9]|1[0-2])$/)
- Responde: `{ mes: string; desde: string; hasta: string; diasTotales: number; diasTranscurridos: number; resueltosDelMes: number; ahora: { activos: number; enProceso: number; resueltosHoy: number; asignadosHoy: number }; tecnicos: ({ tecnico: { id: number; nombre: string; activo: boolean; avatarUrl: null | string }; totalTickets: number; resueltos: number; pendientes: number; tasaResolucion: number; horasPromedio: null | number; resueltosPorDia: number; proyeccion: number })[] }`

### GET /ticket-metrica/resueltos-por-dia

- Acceso: Roles: ROLES_SIN_TECNICO
- Query `MetricaMesQueryDto`:
    - `mes?`: `string` — Matches(/^\d{4}-(0[1-9]|1[0-2])$/)
- Responde: `{ mes: string; tecnicos: ({ id: number; nombre: string; activo: boolean; avatarUrl: null | string })[]; dias: { fecha: string; total: number; porTecnico: { tecnicoId: number; resueltos: number }[] }[] }`
