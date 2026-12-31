import type {
  AuthUser,
  ForgotPasswordInput,
  LinkedOAuthAccount,
  OAuthProvider,
  ResetPasswordInput,
  SignInInput,
  SignUpInput,
  UpdatePasswordInput,
  UpdateProfileInput,
} from './types';

export type { OAuthProvider } from './types';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

export function getOAuthUrl(
  provider: OAuthProvider,
  intent: 'login' | 'link' = 'login',
): string {
  return intent === 'link'
    ? `${API_URL}/auth/${provider}?intent=link`
    : `${API_URL}/auth/${provider}`;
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

export function updateProfile(input: UpdateProfileInput): Promise<AuthUser> {
  return request<AuthUser>('/users/me', {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export async function updatePassword(
  input: UpdatePasswordInput,
): Promise<void> {
  await request<void>('/users/me/password', {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export function getLinkedOAuthAccounts(
  signal?: AbortSignal,
): Promise<LinkedOAuthAccount[]> {
  return request<LinkedOAuthAccount[]>('/users/me/oauth', { signal });
}

export async function deleteAccount(): Promise<void> {
  await request<void>('/users/me', { method: 'DELETE' });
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
