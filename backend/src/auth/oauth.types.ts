export type OAuthProvider = 'google' | 'github';

export type OAuthProfile = Readonly<{
  provider: OAuthProvider;
  providerUserId: string;
  email: string;
  name: string;
}>;
