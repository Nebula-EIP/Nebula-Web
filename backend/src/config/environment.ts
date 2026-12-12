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

function readPort(configuration: Record<string, unknown>): number {
  const value = configuration.PORT ?? '3001';
  const port = Number(value);

  if (!Number.isInteger(port) || port < 1 || port > 65_535) {
    throw new Error('PORT must be an integer between 1 and 65535.');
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

export function validateEnvironment(
  configuration: Record<string, unknown>,
): Record<string, unknown> {
  const jwtSecret = readRequiredString(configuration, 'JWT_SECRET');

  if (jwtSecret.length < 32) {
    throw new Error('JWT_SECRET must contain at least 32 characters.');
  }

  return {
    ...configuration,
    NODE_ENV: readNodeEnvironment(configuration),
    PORT: readPort(configuration),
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
  };
}
