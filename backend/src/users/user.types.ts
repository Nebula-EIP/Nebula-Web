import type { OAuthProvider } from '../auth/oauth.types';

export type PublicUser = Readonly<{
  id: string;
  name: string;
  email: string;
  bio: string | null;
  avatarUrl: string | null;
  hasPassword: boolean;
  createdAt: Date;
}>;

export type UserWithPassword = PublicUser &
  Readonly<{
    passwordHash: string | null;
  }>;

export type LinkedOAuthAccount = Readonly<{
  provider: OAuthProvider;
  connectedAt: Date;
}>;

export type PasswordResetTokenRecord = Readonly<{
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  usedAt: Date | null;
}>;
