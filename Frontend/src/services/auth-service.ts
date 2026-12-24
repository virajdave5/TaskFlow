
import { apiRequest, saveToken, removeToken } from "../api";

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  createdAt: string;
}

interface LoginResponse {
  message: string;
  token: string;
  user: AuthUser;
}

interface RegisterResponse {
  message: string;
  user: AuthUser;
}

export async function register(
  fullName: string,
  email: string,
  password: string
): Promise<AuthUser> {
  const response = await apiRequest<RegisterResponse>(
    "/api/auth/register",
    {
      method: "POST",
      body: JSON.stringify({ fullName, email, password }),
    }
  );

  return response.user;
}

export async function login(
  email: string,
  password: string
): Promise<AuthUser> {
  const response = await apiRequest<LoginResponse>(
    "/api/auth/login",
    {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }
  );

  saveToken(response.token);
  return response.user;
}

export async function getCurrentUser(): Promise<AuthUser> {
  return apiRequest<AuthUser>("/api/profile");
}

export function logout(): void {
  removeToken();
}
