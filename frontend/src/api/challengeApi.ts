import { apiRequest } from "./client";
import type { Attempt, AttemptPayload, AttemptResponse, Challenge, CreateChallengePayload } from "../types/challenge";

export const challengeApi = {
  async listChallenges() {
    const data = await apiRequest<{ challenges: Challenge[] }>("/challenges");
    return data.challenges;
  },

  async getChallenge(id: string) {
    const data = await apiRequest<{ challenge: Challenge }>(`/challenges/${id}`);
    return data.challenge;
  },

  createChallenge(payload: CreateChallengePayload) {
    return apiRequest<{ challenge: Challenge }>("/challenges", {
      method: "POST",
      body: payload
    });
  },

  deleteChallenge(challengeId: string) {
    return apiRequest<void>(`/challenges/${challengeId}`, {
      method: "DELETE"
    });
  },

  submitAttempt(challengeId: string, payload: AttemptPayload) {
    return apiRequest<AttemptResponse>(`/challenges/${challengeId}/attempts`, {
      method: "POST",
      body: payload
    });
  },

  async getMyAttempts(challengeId: string) {
    const data = await apiRequest<{ attempts: Attempt[] }>(`/challenges/${challengeId}/attempts/me`);
    return data.attempts;
  }
};
