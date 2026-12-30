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
