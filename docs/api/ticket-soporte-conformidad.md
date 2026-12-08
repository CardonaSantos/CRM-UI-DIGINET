# ticket-soporte-conformidad

## `TicketSoporteConformidadController`

Código: `src/modules/ticket-soporte-conformidad/presentation/http/ticket-soporte-conformidad.controller.ts`

### POST /ticket-soporte-conformidad/tickets/:ticketId

- Acceso: cualquier sesión
- Ruta `ticketId`: `number`
- Responde: `{ id: number; ticketId: number; clienteId: null | number; tecnicoAsignadoId: null | number; creadoPorId: null | number; resultado: 'PENDIENTE' | 'CONFORME' | 'REQUIERE_RETRABAJO'; creadoEn: string; actualizadoEn: string; respondidoEn: null | string }`

### POST /ticket-soporte-conformidad/:conformidadId/firma-tecnico

- Acceso: cualquier sesión
- Código: HttpStatus.OK
- Multipart: `FileInterceptor('firma')`
- Ruta `conformidadId`: `number`
- Archivo `file`: `unknown`
- Responde: `{ conformidadId: number; firmaId: number; mediaId: number; usuarioFirmanteId: number; nombreFirmante: string; firmadoEn: string }`

### GET /ticket-soporte-conformidad/:conformidadId

- Acceso: cualquier sesión
- Ruta `conformidadId`: `number`
- Responde: `{ id: number; ticketId: number; clienteId: null | number; tecnicoAsignadoId: null | number; creadoPorId: null | number; resultado: 'PENDIENTE' | 'CONFORME' | 'REQUIERE_RETRABAJO'; creadoEn: string; actualizadoEn: string; respondidoEn: null | string; ticket: { id: number; estado: string; prioridad: string; titulo: null | string; descripcion: null | string; fechaApertura: string; fechaAsignacion: null | string; fechaInicioAtencion: null | string; fechaResolucionTecnico: null | string; fechaCierre: null | string; fijado: boolean; clienteActual: null | { id: number; nombreCompleto: string; telefono: null | string; direccion: null | string }; tecnicoActual: null | { id: number; nombre: string }; creadoPor: null | { id: number; nombre: string } }; cliente: null | { id: number; nombreCompleto: string; telefono: null | string; direccion: null | string }; tecnicoAsignado: null | { id: number; nombre: string }; creadoPor: null | { id: number; nombre: string }; firmas: ({ id: number; tipo: 'CLIENTE' | 'TECNICO'; origen: 'CRM' | 'PUBLICO'; nombreFirmante: string; firmadoEn: string; usuarioFirmante: null | { id: number; nombre: string }; media: { id: number; cdnUrl: null | string; mimeType: null | string } })[]; resumen: { tieneFirmaCliente: boolean; tieneFirmaTecnico: boolean; firmaClienteEn: null | string; firmaTecnicoEn: null | string; cantidadFirmas: number; requiereRetrabajo: boolean; estaConforme: boolean; estaPendiente: boolean; tiempoRespuestaMinutos: null | number } }`

### GET /ticket-soporte-conformidad/tickets/:ticketId/actual

- Acceso: cualquier sesión
- Ruta `ticketId`: `number`
- Responde: `{ id: number; ticketId: number; clienteId: null | number; tecnicoAsignadoId: null | number; creadoPorId: null | number; resultado: 'PENDIENTE' | 'CONFORME' | 'REQUIERE_RETRABAJO'; creadoEn: string; actualizadoEn: string; respondidoEn: null | string; ticket: { id: number; estado: string; prioridad: string; titulo: null | string; descripcion: null | string; fechaApertura: string; fechaAsignacion: null | string; fechaInicioAtencion: null | string; fechaResolucionTecnico: null | string; fechaCierre: null | string; fijado: boolean; clienteActual: null | { id: number; nombreCompleto: string; telefono: null | string; direccion: null | string }; tecnicoActual: null | { id: number; nombre: string }; creadoPor: null | { id: number; nombre: string } }; cliente: null | { id: number; nombreCompleto: string; telefono: null | string; direccion: null | string }; tecnicoAsignado: null | { id: number; nombre: string }; creadoPor: null | { id: number; nombre: string }; firmas: ({ id: number; tipo: 'CLIENTE' | 'TECNICO'; origen: 'CRM' | 'PUBLICO'; nombreFirmante: string; firmadoEn: string; usuarioFirmante: null | { id: number; nombre: string }; media: { id: number; cdnUrl: null | string; mimeType: null | string } })[]; resumen: { tieneFirmaCliente: boolean; tieneFirmaTecnico: boolean; firmaClienteEn: null | string; firmaTecnicoEn: null | string; cantidadFirmas: number; requiereRetrabajo: boolean; estaConforme: boolean; estaPendiente: boolean; tiempoRespuestaMinutos: null | number } }`

### GET /ticket-soporte-conformidad/tickets/:ticketId/historial

- Acceso: cualquier sesión
- Ruta `ticketId`: `number`
- Responde: `{ ticket: { id: number; estado: string; prioridad: string; titulo: null | string; descripcion: null | string; fechaApertura: string; fechaAsignacion: null | string; fechaInicioAtencion: null | string; fechaResolucionTecnico: null | string; fechaCierre: null | string; fijado: boolean; clienteActual: null | { id: number; nombreCompleto: string; telefono: null | string; direccion: null | string }; tecnicoActual: null | { id: number; nombre: string }; creadoPor: null | { id: number; nombre: string } }; conformidades: ({ id: number; ticketId: number; clienteId: null | number; tecnicoAsignadoId: null | number; creadoPorId: null | number; resultado: 'PENDIENTE' | 'CONFORME' | 'REQUIERE_RETRABAJO'; creadoEn: string; actualizadoEn: string; respondidoEn: null | string; ticket: { id: number; estado: string; prioridad: string; titulo: null | string; descripcion: null | string; fechaApertura: string; fechaAsignacion: null | string; fechaInicioAtencion: null | string; fechaResolucionTecnico: null | string; fechaCierre: null | string; fijado: boolean; clienteActual: null | { id: number; nombreCompleto: string; telefono: null | string; direccion: null | string }; tecnicoActual: null | { id: number; nombre: string }; creadoPor: null | { id: number; nombre: string } }; cliente: null | { id: number; nombreCompleto: string; telefono: null | string; direccion: null | string }; tecnicoAsignado: null | { id: number; nombre: string }; creadoPor: null | { id: number; nombre: string }; firmas: ({ id: number; tipo: 'CLIENTE' | 'TECNICO'; origen: 'CRM' | 'PUBLICO'; nombreFirmante: string; firmadoEn: string; usuarioFirmante: null | { id: number; nombre: string }; media: { id: number; cdnUrl: null | string; mimeType: null | string } })[]; resumen: { tieneFirmaCliente: boolean; tieneFirmaTecnico: boo…`
