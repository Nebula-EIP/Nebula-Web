import type {
  AuthUser,
  ForgotPasswordInput,
  ResetPasswordInput,
  SignInInput,
  SignUpInput,
} from './types';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

export type OAuthProvider = 'google' | 'github';

export function getOAuthUrl(provider: OAuthProvider): string {
  return `${API_URL}/auth/${provider}`;
}

type ApiErrorBody = Readonly<{
  code?: string;
  message?: string | readonly string[];
}>;

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code?: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function signUp(input: SignUpInput): Promise<AuthUser> {
  return request<AuthUser>('/auth/sign-up', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function signIn(input: SignInInput): Promise<AuthUser> {
  return request<AuthUser>('/auth/sign-in', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function signOut(): Promise<void> {
  await request<void>('/auth/sign-out', { method: 'POST' });
}

export async function requestPasswordReset(
  input: ForgotPasswordInput,
): Promise<void> {
  await request<void>('/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function resetPassword(input: ResetPasswordInput): Promise<void> {
  await request<void>('/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function getCurrentUser(
  signal?: AbortSignal,
): Promise<AuthUser | null> {
  try {
    return await request<AuthUser>('/auth/me', { signal });
  } catch (error: unknown) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...init.headers,
    },
  });

  if (!response.ok) {
    const body = await readErrorBody(response);
    const rawMessage = body.message;
    const message = Array.isArray(rawMessage)
      ? rawMessage.join(' ')
      : typeof rawMessage === 'string'
        ? rawMessage
        : 'The request could not be completed.';

    throw new ApiError(message, response.status, body.code);
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

async function readErrorBody(response: Response): Promise<ApiErrorBody> {
  try {
    return (await response.json()) as ApiErrorBody;
  } catch {
    return {};
  }
}
