import { ApiError } from "../../api/client";

import {
  createSession,
  getSessionQuota,
} from "../../api/sessions.api";

import type { SessionResponse } from "../../api/sessions.api";

import {
  getOrCreateDeviceId,
  getSessionToken,
  removeSessionToken,
  saveSessionToken,
} from "../../storage/sessionStorage";

let pendingSession: Promise<SessionResponse> | null = null;

async function loadSession(): Promise<SessionResponse> {
  const deviceId = getOrCreateDeviceId();

  const existingToken = getSessionToken();

  if (existingToken) {
    try {
      const quota = await getSessionQuota(existingToken);

      return {
        token: existingToken,
        remaining: quota.remaining,
      };
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        removeSessionToken();
      } else {
        throw error;
      }
    }
  }

  const session = await createSession(deviceId);

  saveSessionToken(session.token);

  return session;
}

export function initializeSession(): Promise<SessionResponse> {
  if (pendingSession) {
    return pendingSession;
  }

  pendingSession = loadSession().finally(() => {
    pendingSession = null;
  });

  return pendingSession;
}