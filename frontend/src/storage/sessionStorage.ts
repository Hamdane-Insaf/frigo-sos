const DEVICE_ID_KEY = "frigo-sos:device-id";
const TOKEN_KEY = "frigo-sos:session-token";

export function getOrCreateDeviceId(): string {
  const existingId = localStorage.getItem(DEVICE_ID_KEY);

  if (existingId) {
    return existingId;
  }

  const deviceId = crypto.randomUUID();

  localStorage.setItem(DEVICE_ID_KEY, deviceId);

  return deviceId;
}

export function getSessionToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function saveSessionToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function removeSessionToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}