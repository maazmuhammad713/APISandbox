import crypto from "crypto";

const PREFIX = "mk_";

export function generateApiKey(): string {
  const random = crypto.randomBytes(32).toString("hex");
  return `${PREFIX}${random}`;
}

export function isValidApiKeyFormat(key: string): boolean {
  return key.startsWith(PREFIX) && key.length === PREFIX.length + 64;
}
