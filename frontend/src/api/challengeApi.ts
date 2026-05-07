import { apiRequest } from "./client";
import type { Attempt, AttemptPayload, AttemptResponse, Challenge, CreateChallengePayload } from "../types/challenge";

function unwrapChallengeList(data: { challenges?: Challenge[]; items?: Challenge[] }): Challenge[] {
  return data.challenges ?? data.items ?? [];
}

export const challengeApi = {
  async listChallenges() {
    const data = await apiRequest<{ challenges?: Challenge[]; items?: Challenge[] }>("/challenges");
    return unwrapChallengeList(data);
  },

  async getChallenge(id: string) {
    const data = await apiRequest<{ challenge?: Challenge } | Challenge>(`/challenges/${id}`);
    return "challenge" in data && data.challenge ? data.challenge : (data as Challenge);
  },

  createChallenge(payload: CreateChallengePayload) {
    return apiRequest<{ challenge: Challenge }>("/challenges", {
      method: "POST",
      body: payload
    });
  },

  submitAttempt(challengeId: string, payload: AttemptPayload) {
    return apiRequest<AttemptResponse>(`/challenges/${challengeId}/attempts`, {
      method: "POST",
      body: payload
    });
  },

  async getMyAttempts(challengeId: string) {
    const data = await apiRequest<{ attempts?: Attempt[]; items?: Attempt[] }>(`/challenges/${challengeId}/attempts/me`);
    return data.attempts ?? data.items ?? [];
  }
};
