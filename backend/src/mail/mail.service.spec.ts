import { ConfigService } from '@nestjs/config';
import { createTransport } from 'nodemailer';
import { MailService } from './mail.service';

jest.mock('nodemailer', () => ({
  createTransport: jest.fn(),
}));

type SentMailOptions = Readonly<{
  from: string;
  to: string;
  subject: string;
  text: string;
  html: string;
}>;

describe('MailService', () => {
  const sendMailMock = jest.fn<
    Promise<{ messageId: string }>,
    [SentMailOptions]
  >(() => Promise.resolve({ messageId: 'msg-1' }));
  const closeMock = jest.fn<void, []>();
  const createTransportMock = createTransport as jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    createTransportMock.mockReturnValue({
      sendMail: sendMailMock,
      close: closeMock,
    });
  });

  it('configures unauthenticated local Mailpit transport by default and closes on destroy', () => {
    const configValues: Record<string, unknown> = {};
    const configService = {
      get: jest.fn((key: string) => configValues[key]),
    } as unknown as ConfigService;

    const mailService = new MailService(configService);

    expect(createTransportMock).toHaveBeenCalledWith({
      host: 'localhost',
      port: 1025,
      secure: false,
    });

    mailService.onModuleDestroy();
    expect(closeMock).toHaveBeenCalledTimes(1);
  });

  it('escapes HTML in user names and sends multipart password reset emails', async () => {
    const configValues: Record<string, unknown> = {
      SMTP_HOST: 'smtp.nebula.test',
      SMTP_PORT: 587,
      SMTP_SECURE: 'true',
      SMTP_USER: 'smtp-user',
      SMTP_PASS: 'smtp-pass',
      MAIL_FROM: 'Nebula <noreply@nebula-app.com>',
    };
    const configService = {
      get: jest.fn((key: string) => configValues[key]),
    } as unknown as ConfigService;

    const mailService = new MailService(configService);

    expect(createTransportMock).toHaveBeenCalledWith({
      host: 'smtp.nebula.test',
      port: 587,
      secure: true,
      auth: {
        user: 'smtp-user',
        pass: 'smtp-pass',
      },
    });

    await mailService.sendPasswordResetEmail({
      to: 'ada@example.com',
      name: 'Ada <script>alert(1)</script>',
      resetUrl: 'http://localhost:3000/reset-password?token=abc123',
      expiresInMinutes: 60,
    });

    expect(sendMailMock).toHaveBeenCalledTimes(1);
    const mailPayload = sendMailMock.mock.calls[0]?.[0];
    expect(mailPayload).toBeDefined();

    expect(mailPayload?.from).toBe('Nebula <noreply@nebula-app.com>');
    expect(mailPayload?.to).toBe('ada@example.com');
    expect(mailPayload?.subject).toBe('Reset your Nebula password');
    expect(mailPayload?.text).toContain(
      'http://localhost:3000/reset-password?token=abc123',
    );
    expect(mailPayload?.text).toContain('60 minutes');
    expect(mailPayload?.html).toContain(
      'Ada &lt;script&gt;alert(1)&lt;/script&gt;',
    );
    expect(mailPayload?.html).not.toContain('<script>');
    expect(mailPayload?.html).toContain(
      'href="http://localhost:3000/reset-password?token=abc123"',
    );
  });
});
