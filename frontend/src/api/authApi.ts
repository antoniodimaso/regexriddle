import { apiRequest, clearCsrfToken } from "./client";
import type { AuthResponse, LoginPayload, PublicUser, RegisterPayload } from "../types/auth";

export const authApi = {
  async register(payload: RegisterPayload) {
    clearCsrfToken();
    return apiRequest<AuthResponse>("/auth/register", {
      method: "POST",
      body: payload,
      skipCsrf: true
    });
  },

  async login(payload: LoginPayload) {
    clearCsrfToken();
    return apiRequest<AuthResponse>("/auth/login", {
      method: "POST",
      body: payload,
      skipCsrf: true
    });
  },

  async logout() {
    try {
      return await apiRequest<{ ok?: boolean }>("/auth/logout", {
        method: "POST"
      });
    } finally {
      clearCsrfToken();
    }
  },

  me() {
    return apiRequest<AuthResponse | { user: PublicUser | null }>("/auth/me");
  }
};
