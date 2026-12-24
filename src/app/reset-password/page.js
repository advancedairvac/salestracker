import Link from "@/components/ui/navigation-link";

import { prisma } from "@/lib/prisma";
import { hashSecureToken } from "@/lib/auth/secure-tokens";
import Breadcrumbs from "@/components/ui/breadcrumbs";
import AppFooter from "@/components/layout/app-footer";
import ResetPasswordForm from "@/components/login/reset-password-form";

export const metadata = {
  title: "Reset Password",
  description: "Choose a new password for your Sales Tracker account.",
};

export default async function ResetPasswordPage({ searchParams }) {
  const params = await searchParams;
  const token = String(params?.token || "").trim();
  let isValidToken = false;

  if (/^[a-f0-9]{64}$/i.test(token)) {
    try {
      const resetRequest = await prisma.passwordResetToken.findUnique({
        where: { tokenHash: hashSecureToken(token) },
        select: {
          expiresAt: true,
          user: {
            select: {
              status: true,
              passwordHash: true,
            },
          },
        },
      });

      isValidToken = Boolean(
        resetRequest &&
          resetRequest.expiresAt > new Date() &&
          resetRequest.user.status === "ACTIVE" &&
          resetRequest.user.passwordHash,
      );
    } catch (error) {
      console.error("Password reset link validation failed:", error);
    }
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-white text-black">
      <main className="flex flex-1 flex-col px-5 pt-5 lg:px-23 lg:pt-10">
        <div className="flex w-full max-w-2xl flex-1 flex-col">
          <Breadcrumbs
            items={[{ label: "Sales Tracker", href: "/" }]}
            currentPage="Reset Password"
          />

          <section className="mt-5 flex flex-1 flex-col sm:mt-6">
            <h1 className="max-w-[650px] text-[22px] font-semibold leading-[1.3] sm:text-[26px] lg:text-[28px]">
              Excellence, accountability, organization; Advanced.
            </h1>

            <div className="mt-16 w-full sm:mt-20 lg:mt-24">
              {isValidToken ? (
                <>
                  <h2 className="text-lg font-semibold text-black">Choose a new password</h2>
                  <p className="mt-2 max-w-xl text-sm leading-6 text-neutral-600">
                    Enter and confirm your new password to finish recovering your account.
                  </p>
                  <ResetPasswordForm token={token} />
                </>
              ) : (
                <>
                  <h2 className="text-lg font-semibold text-black">Reset link unavailable</h2>
                  <p className="mt-2 max-w-xl text-sm leading-6 text-neutral-600">
                    This reset link is invalid, expired, or has already been used. Request a new link to continue.
                  </p>
                  <Link
                    href="/forgot-password"
                    className="mt-6 flex min-h-[38px] w-full max-w-2xl items-center justify-center border border-black bg-black px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-neutral-800"
                  >
                    Request a New Reset Link
                  </Link>
                </>
              )}
            </div>
          </section>
        </div>
      </main>
      <AppFooter />
    </div>
  );
}
