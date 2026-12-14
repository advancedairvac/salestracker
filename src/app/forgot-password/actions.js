"use server";

import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import {
  generateSecureToken,
  hashSecureToken,
} from "@/lib/auth/secure-tokens";
import { sendPasswordResetEmail } from "@/lib/email/send-password-reset";

const GENERIC_RESPONSE = {
  success: true,
  message:
    "If an active account matches that email or username, password reset instructions will be sent to its registered email address.",
};

async function getPasswordResetUrl(token) {
  const configuredOrigin =
    process.env.APP_URL || process.env.NEXT_PUBLIC_APP_URL;
  if (configuredOrigin) {
    const url = new URL("/reset-password", configuredOrigin);
    url.searchParams.set("token", token);
    return url.toString();
  }

  const headerStore = await headers();
  const forwardedHost = headerStore.get("x-forwarded-host");
  const host = forwardedHost || headerStore.get("host");

  if (!host) throw new Error("Unable to determine application host.");

  const forwardedProtocol = headerStore.get("x-forwarded-proto");
  const protocol =
    forwardedProtocol?.split(",")[0]?.trim() ||
    (process.env.NODE_ENV === "production" ? "https" : "http");

  return `${protocol}://${host}/reset-password?token=${encodeURIComponent(token)}`;
}

export async function requestPasswordReset(values) {
  const identifier = String(values?.identifier || "").trim();

  if (!identifier || identifier.length > 254) return GENERIC_RESPONSE;

  try {
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: { equals: identifier, mode: "insensitive" } },
          { username: { equals: identifier, mode: "insensitive" } },
        ],
        status: "ACTIVE",
        passwordHash: { not: null },
      },
      select: {
        id: true,
        name: true,
        email: true,
      },
    });

    if (!user) return GENERIC_RESPONSE;

    const token = generateSecureToken();
    const tokenHash = hashSecureToken(token);
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

    await prisma.passwordResetToken.upsert({
      where: { userId: user.id },
      update: { tokenHash, expiresAt, createdAt: new Date() },
      create: { userId: user.id, tokenHash, expiresAt },
    });

    try {
      await sendPasswordResetEmail({
        name: user.name,
        email: user.email,
        resetUrl: await getPasswordResetUrl(token),
      });
    } catch (error) {
      await prisma.passwordResetToken.deleteMany({
        where: { userId: user.id, tokenHash },
      });
      throw error;
    }

    return GENERIC_RESPONSE;
  } catch (error) {
    console.error("Password reset request failed:", error);
    return GENERIC_RESPONSE;
  }
}

export async function resetPassword(values) {
  const token = String(values?.token || "").trim();
  const password = String(values?.password || "");
  const confirmPassword = String(values?.confirmPassword || "");

  if (!/^[a-f0-9]{64}$/i.test(token)) return { error: "invalid-token" };
  if (password.length < 4) return { error: "password-length" };
  if (password !== confirmPassword) return { error: "password-match" };

  try {
    const tokenHash = hashSecureToken(token);
    const now = new Date();
    const resetRequest = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      select: {
        id: true,
        userId: true,
        expiresAt: true,
        user: {
          select: {
            status: true,
            passwordHash: true,
          },
        },
      },
    });

    if (
      !resetRequest ||
      resetRequest.expiresAt <= now ||
      resetRequest.user.status !== "ACTIVE" ||
      !resetRequest.user.passwordHash
    ) {
      return { error: "invalid-token" };
    }

    const bcrypt = await import("bcryptjs");
    const passwordHash = await bcrypt.hash(password, 12);

    const completed = await prisma.$transaction(async (tx) => {
      const consumed = await tx.passwordResetToken.deleteMany({
        where: {
          id: resetRequest.id,
          tokenHash,
          expiresAt: { gt: now },
        },
      });

      if (consumed.count !== 1) return false;

      const updated = await tx.user.updateMany({
        where: {
          id: resetRequest.userId,
          status: "ACTIVE",
          passwordHash: { not: null },
        },
        data: { passwordHash },
      });

      if (updated.count !== 1) {
        throw new Error("PASSWORD_RESET_ACCOUNT_NOT_ACTIVE");
      }

      return true;
    });

    return completed ? { success: true } : { error: "invalid-token" };
  } catch (error) {
    console.error("Password reset completion failed:", error);
    return { error: "server" };
  }
}
