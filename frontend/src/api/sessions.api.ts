import { apiRequest } from "./client";

import type { components } from "./generated/schema";

export type SessionResponse =
  components["schemas"]["SessionResponse"];

export type SessionQuota =
  components["schemas"]["SessionQuota"];

type SessionCreateRequest =
  components["schemas"]["SessionCreateRequest"];

export function createSession(
  deviceId: string,
): Promise<SessionResponse> {
  const body: SessionCreateRequest = {
    device_id: deviceId,
  };

  return apiRequest<SessionResponse>("/sessions", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function getSessionQuota(
  token: string,
): Promise<SessionQuota> {
  return apiRequest<SessionQuota>("/sessions/me", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}