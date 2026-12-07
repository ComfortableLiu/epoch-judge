import type { RoleValue } from './common';

export interface AuthUserResponse {
  id: string;
  username: string;
  role: RoleValue;
}

export interface AuthResponse {
  accessToken: string;
  user: AuthUserResponse;
}
