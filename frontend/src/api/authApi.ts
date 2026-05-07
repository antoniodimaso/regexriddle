import { apiRequest } from "./client";
import type { AuthResponse, LoginPayload, PublicUser, RegisterPayload, UpdateProfilePayload } from "../types/auth";

export const authApi = {
  register(payload: RegisterPayload) {
    return apiRequest<AuthResponse>("/auth/register", {
      method: "POST",
      body: payload
    });
  },

  login(payload: LoginPayload) {
    return apiRequest<AuthResponse>("/auth/login", {
      method: "POST",
      body: payload
    });
  },

  logout() {
    return apiRequest<{ ok?: boolean }>("/auth/logout", {
      method: "POST"
    });
  },

  me() {
    return apiRequest<AuthResponse | { user: PublicUser | null }>("/auth/me");
  },

  updateProfile(payload: UpdateProfilePayload) {
    return apiRequest<AuthResponse>("/auth/me", {
      method: "PATCH",
      body: payload
    });
  }
};
