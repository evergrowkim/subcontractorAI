import { api } from "./api";

interface LoginRequest {
  email: string;
  password: string;
}

interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  company_name?: string;
}

interface AuthResponse {
  access_token: string;
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
    company_id: string | null;
    is_active: boolean;
    created_at: string;
  };
}

export async function login(data: LoginRequest): Promise<AuthResponse> {
  const res = await api.post<AuthResponse>("/auth/login", data);
  localStorage.setItem("access_token", res.access_token);
  return res;
}

export async function register(data: RegisterRequest): Promise<AuthResponse> {
  const res = await api.post<AuthResponse>("/auth/register", data);
  localStorage.setItem("access_token", res.access_token);
  return res;
}

export function logout(): void {
  localStorage.removeItem("access_token");
}

export async function getMe(): Promise<AuthResponse["user"]> {
  return api.get<AuthResponse["user"]>("/auth/me");
}
