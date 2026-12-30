import fs from "fs";
import path from "path";

export interface DevGoConfig {
  name?: string;
  framework?: string;
  server?: {
    command?: string;
    args?: string[];
    port?: number;
  };
  connection?: {
    mode?: "lan" | "tunnel";
    tunnel?: {
      provider?: "ngrok" | "localtunnel" | "custom";
      authToken?: string;
      subdomain?: string;
      customUrl?: string;
    };
  };
}

export function validateConfig(config: unknown): config is DevGoConfig {
  if (!config || typeof config !== "object") return false;
  return true;
}

export function loadConfig(cwd: string = process.cwd()): DevGoConfig {
  const configPath = path.join(cwd, "devgo.config.json");
  if (!fs.existsSync(configPath)) {
    return {};
  }
  try {
    const raw = fs.readFileSync(configPath, "utf-8");
    const parsed = JSON.parse(raw);
    if (!validateConfig(parsed)) {
      throw new Error("Invalid configuration schema");
    }
    return parsed;
  } catch (err) {
    throw new Error(`Invalid devgo.config.json: ${err instanceof Error ? err.message : String(err)}`);
  }
}
