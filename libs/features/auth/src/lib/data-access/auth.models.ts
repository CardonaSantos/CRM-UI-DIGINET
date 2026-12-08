/** DTOs de SERVER_CRM_NOVA `auth.controller.ts`. */
export interface LoginDto {
  correo: string;
  contrasena: string;
}

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  token_type: 'Bearer';
  expires_in: number;
  user: {
    id: number;
    nombre: string;
    correo: string;
    rol: string;
    activo: boolean;
    empresaId: number;
    avatarUrl: string | null;
    portadaUrl: string | null;
  };
}
