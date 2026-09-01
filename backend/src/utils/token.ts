import crypto from "crypto";

export function generateRandomToken(): string {
  return crypto.randomBytes(48).toString("base64url");
}

export function hashToken(token: string): string {
  return crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");
}

export function generateFamilyId(): string {
  return crypto.randomUUID();
}