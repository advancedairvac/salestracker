import { generateSecureToken, hashSecureToken } from "@/lib/auth/secure-tokens";

export const INVITATION_DURATION_HOURS = 48;

export function generateInvitationToken() {
  return generateSecureToken();
}

export function hashInvitationToken(token) {
  return hashSecureToken(token);
}

export function getInvitationExpiry() {
  const expiresAt = new Date();

  expiresAt.setHours(
    expiresAt.getHours() + INVITATION_DURATION_HOURS,
  );

  return expiresAt;
}
