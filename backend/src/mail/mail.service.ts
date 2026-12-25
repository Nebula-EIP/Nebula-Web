import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createTransport, type Transporter } from 'nodemailer';

export type PasswordResetEmailInput = Readonly<{
  to: string;
  name: string;
  resetUrl: string;
  expiresInMinutes: number;
}>;

@Injectable()
export class MailService implements OnModuleDestroy {
  private readonly transporter: Transporter;
  private readonly from: string;

  constructor(configService: ConfigService) {
    const host = configService.get<string>('SMTP_HOST') ?? 'localhost';
    const rawPort = configService.get<number | string>('SMTP_PORT') ?? 1025;
    const port = typeof rawPort === 'number' ? rawPort : Number(rawPort);
    const rawSecure = configService.get<boolean | string>('SMTP_SECURE');
    const secure = rawSecure === true || rawSecure === 'true';
    const smtpUser = configService.get<string>('SMTP_USER');
    const smtpPass = configService.get<string>('SMTP_PASS');

    this.from =
      configService.get<string>('MAIL_FROM') ??
      'Nebula <noreply@nebula-app.com>';

    this.transporter = createTransport({
      host,
      port,
      secure,
      ...(smtpUser && smtpPass
        ? {
            auth: {
              user: smtpUser,
              pass: smtpPass,
            },
          }
        : {}),
    });
  }

  onModuleDestroy(): void {
    this.transporter.close();
  }

  async sendPasswordResetEmail(input: PasswordResetEmailInput): Promise<void> {
    const safeName = escapeHtml(input.name);
    const safeResetUrl = escapeHtml(input.resetUrl);

    const text = [
      `Hello ${input.name},`,
      '',
      'We received a request to reset the password for your Nebula account.',
      `Open the link below within ${input.expiresInMinutes} minutes to set a new password:`,
      '',
      input.resetUrl,
      '',
      'If you did not request a password reset, you can safely ignore this email.',
    ].join('\n');

    const html = [
      '<div style="font-family: sans-serif; line-height: 1.6; color: #111827; max-width: 560px;">',
      `<p>Hello ${safeName},</p>`,
      '<p>We received a request to reset the password for your Nebula account.</p>',
      `<p>Use the button below within <strong>${input.expiresInMinutes} minutes</strong> to choose a new password:</p>`,
      `<p style="margin: 24px 0;"><a href="${safeResetUrl}" style="display: inline-block; padding: 12px 20px; background-color: #111827; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: 600;">Reset password</a></p>`,
      `<p style="font-size: 13px; color: #4b5563;">Or paste this link into your browser:<br /><a href="${safeResetUrl}">${safeResetUrl}</a></p>`,
      '<p style="font-size: 13px; color: #6b7280;">If you did not request a password reset, you can safely ignore this email.</p>',
      '</div>',
    ].join('');

    await this.transporter.sendMail({
      from: this.from,
      to: input.to,
      subject: 'Reset your Nebula password',
      text,
      html,
    });
  }
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
