const VALID_NODE_ENVIRONMENTS = ['development', 'test', 'production'] as const;

type NodeEnvironment = (typeof VALID_NODE_ENVIRONMENTS)[number];

function readRequiredString(
  configuration: Record<string, unknown>,
  key: string,
): string {
  const value = configuration[key];

  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new Error(`${key} must be a non-empty string.`);
  }

  return value;
}

function readNodeEnvironment(
  configuration: Record<string, unknown>,
): NodeEnvironment {
  const value = configuration.NODE_ENV ?? 'development';

  if (
    typeof value !== 'string' ||
    !VALID_NODE_ENVIRONMENTS.includes(value as NodeEnvironment)
  ) {
    throw new Error(
      `NODE_ENV must be one of: ${VALID_NODE_ENVIRONMENTS.join(', ')}.`,
    );
  }

  return value as NodeEnvironment;
}

function readPortNumber(
  configuration: Record<string, unknown>,
  key: string,
  defaultPort: number,
): number {
  const rawValue = configuration[key];
  const value =
    rawValue === undefined ||
    (typeof rawValue === 'string' && rawValue.trim().length === 0)
      ? String(defaultPort)
      : rawValue;
  const port = Number(value);

  if (!Number.isInteger(port) || port < 1 || port > 65_535) {
    throw new Error(`${key} must be an integer between 1 and 65535.`);
  }

  return port;
}

function readUrl(configuration: Record<string, unknown>, key: string): string {
  const value = readRequiredString(configuration, key);

  try {
    new URL(value);
  } catch {
    throw new Error(`${key} must be a valid URL.`);
  }

  return value;
}

function readOptionalString(
  configuration: Record<string, unknown>,
  key: string,
): string | undefined {
  const value = configuration[key];

  if (typeof value !== 'string' || value.trim().length === 0) {
    return undefined;
  }

  return value.trim();
}

function readDefaultedString(
  configuration: Record<string, unknown>,
  key: string,
  defaultValue: string,
): string {
  return readOptionalString(configuration, key) ?? defaultValue;
}

function readBoolean(
  configuration: Record<string, unknown>,
  key: string,
  defaultValue: boolean,
): boolean {
  const value = configuration[key];

  if (
    value === undefined ||
    (typeof value === 'string' && value.trim().length === 0)
  ) {
    return defaultValue;
  }

  if (typeof value === 'boolean') {
    return value;
  }

  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    if (normalized === 'true') {
      return true;
    }
    if (normalized === 'false') {
      return false;
    }
  }

  throw new Error(`${key} must be "true" or "false".`);
}

export function validateEnvironment(
  configuration: Record<string, unknown>,
): Record<string, unknown> {
  const jwtSecret = readRequiredString(configuration, 'JWT_SECRET');

  if (jwtSecret.length < 32) {
    throw new Error('JWT_SECRET must contain at least 32 characters.');
  }

  const smtpUser = readOptionalString(configuration, 'SMTP_USER');
  const smtpPass = readOptionalString(configuration, 'SMTP_PASS');

  if (Boolean(smtpUser) !== Boolean(smtpPass)) {
    throw new Error(
      'SMTP_USER and SMTP_PASS must both be provided when SMTP authentication is enabled.',
    );
  }

  return {
    ...configuration,
    NODE_ENV: readNodeEnvironment(configuration),
    PORT: readPortNumber(configuration, 'PORT', 3001),
    FRONTEND_URL: readUrl(configuration, 'FRONTEND_URL'),
    DATABASE_URL: readUrl(configuration, 'DATABASE_URL'),
    JWT_SECRET: jwtSecret,
    GOOGLE_CLIENT_ID: readOptionalString(configuration, 'GOOGLE_CLIENT_ID'),
    GOOGLE_CLIENT_SECRET: readOptionalString(
      configuration,
      'GOOGLE_CLIENT_SECRET',
    ),
    GITHUB_CLIENT_ID: readOptionalString(configuration, 'GITHUB_CLIENT_ID'),
    GITHUB_CLIENT_SECRET: readOptionalString(
      configuration,
      'GITHUB_CLIENT_SECRET',
    ),
    SMTP_HOST: readDefaultedString(configuration, 'SMTP_HOST', 'localhost'),
    SMTP_PORT: readPortNumber(configuration, 'SMTP_PORT', 1025),
    SMTP_SECURE: readBoolean(configuration, 'SMTP_SECURE', false),
    SMTP_USER: smtpUser,
    SMTP_PASS: smtpPass,
    MAIL_FROM: readDefaultedString(
      configuration,
      'MAIL_FROM',
      'Nebula <noreply@nebula-app.com>',
    ),
  };
}
