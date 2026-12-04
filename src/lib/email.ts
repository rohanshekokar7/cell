import nodemailer from "nodemailer";
import { Resend } from "resend";
import { prisma } from "@/lib/prisma";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function renderTemplateString(
  template: string,
  variables: Record<string, string>,
  escapeValues = false
): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_match, key: string) => {
    const raw = variables[key] ?? "";
    return escapeValues ? escapeHtml(raw) : raw;
  });
}

export interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export async function sendEmail(input: SendEmailInput): Promise<{ provider: string }> {
  const from =
    process.env.EMAIL_FROM || "GES 2027 Secretariat <no-reply@ges2027.example>";
  const requested = (process.env.EMAIL_PROVIDER || "console").toLowerCase();
  let usedProvider = "console";

  try {
    if (requested === "resend" && process.env.RESEND_API_KEY) {
      const resend = new Resend(process.env.RESEND_API_KEY);
      await resend.emails.send({
        from,
        to: input.to,
        subject: input.subject,
        html: input.html,
        text: input.text,
      });
      usedProvider = "resend";
    } else if (requested === "smtp" && process.env.SMTP_HOST) {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: process.env.SMTP_SECURE === "true",
        auth:
          process.env.SMTP_USER && process.env.SMTP_PASSWORD
            ? {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASSWORD,
              }
            : undefined,
      });
      await transporter.sendMail({
        from,
        to: input.to,
        subject: input.subject,
        html: input.html,
        text: input.text,
      });
      usedProvider = "smtp";
    } else {
      console.info(
        `[EMAIL:console] To=${input.to} | Subject=${input.subject}\n${input.text}`
      );
      usedProvider = "console";
    }
  } catch (err) {
    console.error("Email transport error (logged to OutboxEmail):", err);
    usedProvider = `${requested}-fallback`;
  }

  try {
    await prisma.outboxEmail.create({
      data: {
        to: input.to,
        subject: input.subject,
        bodyHtml: input.html,
        bodyText: input.text,
        provider: usedProvider,
        status: "SENT",
      },
    });
  } catch (err) {
    console.error("Failed persisting OutboxEmail:", err);
  }

  return { provider: usedProvider };
}

export async function sendTemplatedEmail(
  templateKey: string,
  to: string,
  variables: Record<string, string>,
  fallback: { subject: string; html: string; text: string }
) {
  const tpl = await prisma.emailTemplate.findUnique({
    where: { key: templateKey },
  });

  const subject = renderTemplateString(
    tpl?.subject ?? fallback.subject,
    variables,
    false
  );
  const html = renderTemplateString(
    tpl?.bodyHtml ?? fallback.html,
    variables,
    true
  );
  const text = renderTemplateString(
    tpl?.bodyText ?? fallback.text,
    variables,
    false
  );

  return sendEmail({ to, subject, html, text });
}
