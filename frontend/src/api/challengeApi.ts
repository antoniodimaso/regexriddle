import { apiRequest } from "./client";
import type {
  AttemptPayload,
  AttemptResponse,
  Challenge,
  ChallengeListResponse,
  CreateChallengePayload
} from "../types/challenge";

export type ListChallengesParams = {
  q?: string;
  page?: number;
  size?: number;
};

function buildChallengeListQuery(params: ListChallengesParams = {}) {
  const query = new URLSearchParams();

  if (params.q?.trim()) {
    query.set("q", params.q.trim());
  }

  if (params.page) {
    query.set("page", String(params.page));
  }

  if (params.size) {
    query.set("size", String(params.size));
  }

  const serializedQuery = query.toString();
  return serializedQuery ? `?${serializedQuery}` : "";
}

export const challengeApi = {
  async listChallenges(params: ListChallengesParams = {}) {
    return apiRequest<ChallengeListResponse>(`/challenges${buildChallengeListQuery(params)}`);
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
  }
};
