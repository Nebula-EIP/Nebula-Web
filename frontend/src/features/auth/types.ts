export type OAuthProvider = 'google' | 'github';

export type AuthUser = Readonly<{
  id: string;
  name: string;
  email: string;
  bio: string | null;
  avatarUrl: string | null;
  hasPassword: boolean;
  createdAt: string;
}>;

export type SignUpInput = Readonly<{
  name: string;
  email: string;
  password: string;
}>;

export type SignInInput = Readonly<{
  email: string;
  password: string;
}>;

export type ForgotPasswordInput = Readonly<{
  email: string;
}>;

export type ResetPasswordInput = Readonly<{
  token: string;
  password: string;
}>;

export type UpdateProfileInput = Readonly<{
  name?: string;
  bio?: string | null;
  avatarUrl?: string | null;
}>;

export type UpdatePasswordInput = Readonly<{
  currentPassword?: string;
  newPassword: string;
}>;

export type LinkedOAuthAccount = Readonly<{
  provider: OAuthProvider;
  connectedAt: string;
}>;
