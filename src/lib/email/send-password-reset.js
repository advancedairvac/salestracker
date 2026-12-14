import { escapeHtml } from "@/lib/email/html-escape";

export async function sendPasswordResetEmail({
  name,
  email,
  resetUrl,
  username,
}) {
  const from = process.env.RESEND_FROM_EMAIL;

  if (!from) throw new Error("RESEND_FROM_EMAIL is missing.");

  const { resend } = await import("@/lib/email/resend");

  const safeName = escapeHtml(name);
  const safeUrl = escapeHtml(resetUrl);
  const safeUsername = username ? escapeHtml(username) : "";

  const result = await resend.emails.send({
    from,
    to: email,
    subject: "Reset your Advanced Sales Tracker password",
    html: `
      <!DOCTYPE html>
      <html>
        <body style="margin:0;padding:32px 16px;background:#f5f5f5;font-family:Arial,sans-serif;color:#111;">
          <div style="max-width:560px;margin:0 auto;background:#ffffff;padding:36px 28px;">
            <h1 style="margin:0 0 24px;font-size:24px;font-weight:700;">ADVANCED</h1>
            <h2 style="font-size:21px;margin:0 0 16px;">Reset Your Password</h2>
            <p style="font-size:15px;line-height:1.7;">Hello ${safeName},</p>
            <p style="font-size:15px;line-height:1.7;">
              We received a request to reset your Advanced Sales Tracker password.
              Use the button below to choose a new password.
            </p>
            ${safeUsername ? `<p style="font-size:15px;line-height:1.7;"><strong>Your username:</strong> ${safeUsername}</p>` : ""}
            <div style="margin:30px 0;">
              <a href="${safeUrl}" style="display:inline-block;background:#111;color:#fff;padding:14px 24px;text-decoration:none;font-size:14px;font-weight:600;">
                RESET PASSWORD
              </a>
            </div>
            <p style="font-size:13px;line-height:1.7;color:#666;">
              This link expires in one hour and can only be used once. If you did not request a reset, you can ignore this email.
            </p>
            <hr style="border:none;border-top:1px solid #eee;margin:30px 0;" />
            <p style="font-size:12px;color:#888;">Advanced Sales Tracker</p>
          </div>
        </body>
      </html>
    `,
  });

  if (result.error) {
    throw new Error(result.error.message || "Unable to send password reset email.");
  }

  return result;
}
