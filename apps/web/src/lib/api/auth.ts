import { AxiosError, InternalAxiosRequestConfig } from "axios";
import { api } from "@/lib/axios";

export type UserRole = "WORKER" | "RECRUITER" | "ADMIN";

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
  fullName: string;
}

interface AuthResponse {
  accessToken: string;
  user: AuthUser;
}

export interface SignupInput {
  email: string;
  password: string;
  fullName: string;
  role: "WORKER" | "RECRUITER";
}

export interface LoginInput {
  email: string;
  password: string;
}

let accessToken: string | null = null;
let refreshPromise: Promise<string | null> | null = null;

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

export function getAccessToken(): string | null {
  return accessToken;
}

api.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const request = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;
    const url = request?.url ?? "";
    const isAuthRequest = ["/auth/login", "/auth/signup", "/auth/refresh"].some((path) => url.includes(path));
    if (error.response?.status !== 401 || !request || request._retry || isAuthRequest) {
      return Promise.reject(error);
    }

    request._retry = true;
    const token = await refreshAccessToken();
    if (!token) {
      return Promise.reject(error);
    }
    request.headers.Authorization = `Bearer ${token}`;
    return api(request);
  },
);

async function refreshAccessToken(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = api
      .post<AuthResponse>("/auth/refresh")
      .then(({ data }) => {
        setAccessToken(data.accessToken);
        return data.accessToken;
      })
      .catch(() => {
        setAccessToken(null);
        return null;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

export const authApi = {
  async signup(input: SignupInput): Promise<AuthResponse> {
    const { data } = await api.post<AuthResponse>("/auth/signup", input);
    setAccessToken(data.accessToken);
    return data;
  },
  async login(input: LoginInput): Promise<AuthResponse> {
    const { data } = await api.post<AuthResponse>("/auth/login", input);
    setAccessToken(data.accessToken);
    return data;
  },
  async refresh(): Promise<string | null> {
    return refreshAccessToken();
  },
  async me(): Promise<AuthUser> {
    const { data } = await api.get<AuthUser>("/auth/me");
    return data;
  },
  async logout(): Promise<void> {
    try {
      await api.post("/auth/logout");
    } finally {
      setAccessToken(null);
    }
  },
};
