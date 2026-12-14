import { createHash, randomBytes } from "crypto";

export function generateSecureToken() {
  return randomBytes(32).toString("hex");
}

export function hashSecureToken(token) {
  return createHash("sha256").update(token).digest("hex");
}
