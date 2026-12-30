export interface DevGoPayload {
  version: number;
  type: "devgo-connection";
  sessionId: string;
  url: string;
  token?: string;
  expiresAt?: string;
  tunnel?: {
    provider: string;
    publicUrl: string;
  };
}

export interface TunnelConfig {
  provider: "ngrok" | "localtunnel" | "custom";
  authToken?: string;
  subdomain?: string;
  customUrl?: string;
}

export interface SessionData {
  sessionId: string;
  localUrl: string;
  publicUrl?: string;
  token: string;
  expiresAt: Date;
  process?: any;
  tunnelProcess?: any;
}

export function validatePayload(data: unknown): data is DevGoPayload {
  if (!data || typeof data !== "object") return false;
  const p = data as Record<string, unknown>;
  return (
    p.version === 1 &&
    p.type === "devgo-connection" &&
    typeof p.sessionId === "string" &&
    typeof p.url === "string"
  );
}

export function generateToken(): string {
  return Math.random().toString(36).substring(2, 15) + 
         Math.random().toString(36).substring(2, 15);
}

export function generateSessionId(): string {
  return Math.random().toString(36).substring(2, 10);
}
