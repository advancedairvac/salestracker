import Link from "@/components/ui/navigation-link";

import Breadcrumbs from "@/components/ui/breadcrumbs";
import AppFooter from "@/components/layout/app-footer";
import ForgotPasswordForm from "@/components/login/forgot-password-form";

export const metadata = {
  title: "Forgot Password",
  description: "Recover access to your Advanced Sales Tracker account.",
};

export default function ForgotPasswordPage() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-white text-black">
      <main className="flex flex-1 flex-col px-5 pt-5 lg:px-23 lg:pt-10">
        <div className="flex w-full max-w-2xl flex-1 flex-col">
          <Breadcrumbs
            items={[{ label: "Sales Tracker", href: "/" }]}
            currentPage="Forgot Password"
          />

          <section className="mt-5 flex flex-1 flex-col sm:mt-6">
            <h1 className="max-w-[650px] text-[22px] font-semibold leading-[1.3] sm:text-[26px] lg:text-[28px]">
              Excellence, accountability, organization; Advanced.
            </h1>

            <div className="mt-16 w-full sm:mt-20 lg:mt-24">
              <h2 className="text-lg font-semibold text-black">Forgot your password?</h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-neutral-600">
                Enter your email address or username. We’ll send a password reset link to the email address on your account.
              </p>

              <ForgotPasswordForm />

              <p className="mt-5 text-sm text-black">
                Remember your password?{" "}
                <Link
                  href="/login"
                  className="underline underline-offset-2 hover:text-neutral-600"
                >
                  Return to login
                </Link>
              </p>
            </div>
          </section>
        </div>
      </main>
      <AppFooter />
    </div>
  );
}
