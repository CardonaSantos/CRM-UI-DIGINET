/** Una notificación de la bandeja: fila de `GET /notificaciones` y datos de `notificacion:creada`. */
export interface NotificacionEnVivo {
  id: number;
  titulo: string | null;
  mensaje: string;
  categoria: 'SISTEMA' | 'FACTURACION' | 'COBRANZA' | 'SOPORTE' | 'RUTA_COBRO' | 'CLIENTE' | 'BOT' | 'OTROS';
  severidad: 'INFO' | 'EXITO' | 'ALERTA' | 'ERROR' | 'CRITICA';
  referencia: { tipo: string; id: number } | null;
  ruta: string | null;
  etiquetaAccion: string | null;
  creadaEn: string;
  leida: boolean;
  leidaEn: string | null;
}

/** Un técnico con su seguimiento de hoy: elemento de `GET real-time-location/tracking/realtime`. */
export interface TrackingTecnicoEnVivo {
  /** `telefono` falta en lo que llega por socket. */
  tecnico: { id: number; nombre: string; telefono?: string | null; rol: string; avatarUrl: string | null };
  tracking: {
    sesionId: number;
    asistenciaId: number;
    minutosSesionActual: number;
    estado: 'ACTIVA' | 'FINALIZADA' | 'EXPIRADA';
    iniciadoEn: string;
    ultimoHeartbeatEn: string;
  };
  jornada: {
    fecha: string;
    horaEntrada: string;
    horaSalida: string | null;
    sesionesTotal: number;
    sesionesFinalizadas: number;
    sesionesExpiradas: number;
    minutosTracking: number;
    minutosJornadaConfirmados: number;
    minutosSinTrackingConfirmados: number;
  };
  ubicacion: {
    latitud: number;
    longitud: number;
    precision: number | null;
    velocidad: number | null;
    bateria: number | null;
    capturadoEn: string | null;
    recibidoEn: string;
  } | null;
  actividad: { ticketsEnProceso: { id: number; titulo: string | null; estado: string; prioridad: string }[] };
}

/**
 * Eventos de SERVER_CRM_NOVA (`docs/eventos-tiempo-real.md`). Se declaran los
 * que la UI ya escucha; cada módulo agrega los suyos con los mismos nombres.
 */
export interface ServerEvents {
  /** Solo super admin, admin y coordinador. */
  'cobranza:caso-cambiado': { casoId: number; clienteId: number };
  /** Solo super admin, admin y coordinador. */
  'cobranza:lote-cambiado': { loteId: number };
  /** Para oficina. */
  'facturacion:cambiada': Record<string, never>;
  /** Para oficina. */
  'ruta-cobro:cambiada': { rutaId: number };
  /** Para todos menos el técnico. `estado` es el valor guardado (puede ser uno antiguo). */
  'ticket-soporte:estado-cambiado': {
    ticketId: number;
    estado: string;
    titulo: string | null;
    tecnico: string | null;
  };
  /** Solo para quien entra o sale del ticket. */
  'ticket-soporte:asignacion-cambiada': {
    ticketId: number;
    cambio: 'ASIGNADO' | 'RETIRADO';
    motivo: 'CREACION' | 'REASIGNACION';
    titulo: string | null;
    estado: string;
    prioridad: string;
    ocurridoEn: string;
  };
  /** Solo para los destinatarios de la notificación. */
  'notificacion:creada': NotificacionEnVivo;
  /** Para oficina: el técnico mandó un punto. Misma forma que un elemento de `/tracking/realtime`. */
  'tracking:ubicacion-actualizada': TrackingTecnicoEnVivo;
  /** Para oficina: una sesión inició, terminó o expiró. */
  'tracking:estado-cambiado': {
    tecnicoId: number;
    sesionTrackingId: number;
    asistenciaId: number;
    estado: 'ACTIVA' | 'FINALIZADA' | 'EXPIRADA';
    iniciadoEn: string;
    finalizadoEn: string | null;
    ultimoHeartbeatEn: string;
  };
}

export type ServerEventName = keyof ServerEvents;
