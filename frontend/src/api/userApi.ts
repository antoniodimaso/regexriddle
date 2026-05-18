import { apiRequest } from "./client";
import type { PublicUser } from "../types/auth";
import type { PublicUserProfile, UserStats } from "../types/leaderboard";

export const userApi = {
  getMyStats() {
    return apiRequest<{ stats: UserStats } | UserStats>("/users/me/stats");
  },

  async getPublicProfile(username: string) {
    const encodedUsername = encodeURIComponent(username);
    const data = await apiRequest<{ profile: PublicUserProfile }>(`/users/${encodedUsername}`);
    return data.profile;
  },

  uploadAvatar(file: File) {
    const formData = new FormData();
    formData.append("avatar", file);

    return apiRequest<{ user: PublicUser }>("/users/me/avatar", {
      method: "POST",
      body: formData,
      isFormData: true
    });
  }
};
