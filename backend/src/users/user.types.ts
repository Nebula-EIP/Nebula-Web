export type PublicUser = Readonly<{
  id: string;
  name: string;
  email: string;
  createdAt: Date;
}>;

export type UserWithPassword = PublicUser &
  Readonly<{
    passwordHash: string | null;
  }>;

export type PasswordResetTokenRecord = Readonly<{
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  usedAt: Date | null;
}>;
