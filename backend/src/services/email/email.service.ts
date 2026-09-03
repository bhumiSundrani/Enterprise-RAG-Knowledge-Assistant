import { Resend } from "resend";
import { env } from "../../config/env";
import { ApiError } from "../../utils/ApiError";
import { resend } from "./resend.provider";
import { generateIdempotencyKey } from "../idempotencyKey.service";


interface SendInvitationEmailParams {
  email: string;
  token: string;
  companyName: string;
  role: "ADMIN" | "USER";
}

export async function sendInvitationEmail(
  data: SendInvitationEmailParams
) {
  const invitationUrl =
    `${env.FRONTEND_URL}/accept-invitation?token=${encodeURIComponent(data.token)}`;

  const { data: emailData, error } = await resend.emails.send({
    from: env.EMAIL_FROM,
    to: [data.email],
    subject: `You're invited to join ${data.companyName}`,

    html: `
      <!DOCTYPE html>
      <html>
        <body style="font-family: Arial, sans-serif; line-height: 1.6;">
          <div style="max-width: 600px; margin: 0 auto; padding: 32px;">
            
            <h2>You're invited to join ${data.companyName}</h2>

            <p>
              You've been invited to join
              <strong>${data.companyName}</strong>
              as a <strong>${data.role}</strong>.
            </p>

            <p>
              Click the button below to accept your invitation and create
              your account.
            </p>

            <a
              href="${invitationUrl}"
              style="
                display: inline-block;
                padding: 12px 20px;
                background: #111827;
                color: white;
                text-decoration: none;
                border-radius: 6px;
              "
            >
              Accept Invitation
            </a>

            <p style="margin-top: 24px;">
              This invitation will expire in 24 hours.
            </p>

            <p>
              If you weren't expecting this invitation, you can safely
              ignore this email.
            </p>

            <hr />

            <p style="font-size: 12px; color: #6b7280;">
              If the button doesn't work, copy and paste this URL into your
              browser:
            </p>

            <p style="font-size: 12px; word-break: break-all;">
              ${invitationUrl}
            </p>

          </div>
        </body>
      </html>
    `,
  }, {
    idempotencyKey: generateIdempotencyKey(),
  });

  if (error) {
    throw new ApiError(
      502,
      "Failed to send invitation email"
    );
  }

  return emailData;
}