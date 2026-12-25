import { validateEnvironment } from './environment';

describe('validateEnvironment', () => {
  const baseConfig = {
    FRONTEND_URL: 'http://localhost:3000',
    DATABASE_URL: 'postgresql://nebula:nebula@localhost:5432/nebula',
    JWT_SECRET: 'a-very-strong-local-jwt-secret-with-32-plus-chars',
  };

  it('applies local Mailpit defaults when optional SMTP variables are omitted', () => {
    const validated = validateEnvironment(baseConfig);

    expect(validated).toMatchObject({
      NODE_ENV: 'development',
      PORT: 3001,
      SMTP_HOST: 'localhost',
      SMTP_PORT: 1025,
      SMTP_SECURE: false,
      SMTP_USER: undefined,
      SMTP_PASS: undefined,
      MAIL_FROM: 'Nebula <noreply@nebula-app.com>',
    });
  });

  it('parses explicit SMTP configuration and credentials', () => {
    const validated = validateEnvironment({
      ...baseConfig,
      SMTP_HOST: 'smtp.example.com',
      SMTP_PORT: '587',
      SMTP_SECURE: 'true',
      SMTP_USER: 'mailer-user',
      SMTP_PASS: 'mailer-secret',
      MAIL_FROM: 'Nebula Security <security@nebula-app.com>',
    });

    expect(validated).toMatchObject({
      SMTP_HOST: 'smtp.example.com',
      SMTP_PORT: 587,
      SMTP_SECURE: true,
      SMTP_USER: 'mailer-user',
      SMTP_PASS: 'mailer-secret',
      MAIL_FROM: 'Nebula Security <security@nebula-app.com>',
    });
  });

  it('rejects partial SMTP credentials when only user or password is set', () => {
    expect(() =>
      validateEnvironment({
        ...baseConfig,
        SMTP_USER: 'mailer-user',
      }),
    ).toThrow(
      'SMTP_USER and SMTP_PASS must both be provided when SMTP authentication is enabled.',
    );
  });

  it('rejects invalid SMTP_PORT and SMTP_SECURE values', () => {
    expect(() =>
      validateEnvironment({
        ...baseConfig,
        SMTP_PORT: '99999',
      }),
    ).toThrow('SMTP_PORT must be an integer between 1 and 65535.');

    expect(() =>
      validateEnvironment({
        ...baseConfig,
        SMTP_SECURE: 'yes',
      }),
    ).toThrow('SMTP_SECURE must be "true" or "false".');
  });
});
