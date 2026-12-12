import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  GITHUB_AUTH_URL,
  GITHUB_EMAILS_URL,
  GITHUB_SCOPES,
  GITHUB_TOKEN_URL,
  GITHUB_USER_URL,
  GOOGLE_AUTH_URL,
  GOOGLE_SCOPES,
  GOOGLE_TOKEN_URL,
  GOOGLE_USERINFO_URL,
} from './oauth.constants';
import type { OAuthProfile, OAuthProvider } from './oauth.types';

type GoogleTokenResponse = {
  access_token?: string;
  error?: string;
};

type GoogleUserInfoResponse = {
  sub: string;
  email: string;
  email_verified?: boolean;
  name?: string;
};

type GitHubTokenResponse = {
  access_token?: string;
  error?: string;
  error_description?: string;
};

type GitHubUserResponse = {
  id: number;
  login: string;
  name: string | null;
  email: string | null;
};

type GitHubEmailResponse = {
  email: string;
  primary: boolean;
  verified: boolean;
};

@Injectable()
export class OAuthService {
  constructor(private readonly configService: ConfigService) {}

  getAuthorizationUrl(provider: OAuthProvider, state: string): string {
    const callbackUrl = this.getCallbackUrl(provider);

    if (provider === 'google') {
      const clientId = this.configService.get<string>('GOOGLE_CLIENT_ID');
      if (!clientId) {
        throw new InternalServerErrorException(
          'Google OAuth is not configured.',
        );
      }

      const params = new URLSearchParams({
        client_id: clientId,
        redirect_uri: callbackUrl,
        response_type: 'code',
        scope: GOOGLE_SCOPES,
        state,
        prompt: 'select_account',
      });

      return `${GOOGLE_AUTH_URL}?${params.toString()}`;
    }

    const clientId = this.configService.get<string>('GITHUB_CLIENT_ID');
    if (!clientId) {
      throw new InternalServerErrorException('GitHub OAuth is not configured.');
    }

    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: callbackUrl,
      scope: GITHUB_SCOPES,
      state,
    });

    return `${GITHUB_AUTH_URL}?${params.toString()}`;
  }

  async handleGoogleCallback(code: string): Promise<OAuthProfile> {
    const clientId = this.configService.get<string>('GOOGLE_CLIENT_ID');
    const clientSecret = this.configService.get<string>('GOOGLE_CLIENT_SECRET');
    const callbackUrl = this.getCallbackUrl('google');

    if (!clientId || !clientSecret) {
      throw new InternalServerErrorException('Google OAuth is not configured.');
    }

    const tokenResponse = await fetch(GOOGLE_TOKEN_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'application/json',
      },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        code,
        grant_type: 'authorization_code',
        redirect_uri: callbackUrl,
      }),
    });

    if (!tokenResponse.ok) {
      throw new UnauthorizedException(
        'Failed to exchange authorization code with Google.',
      );
    }

    const tokenData = (await tokenResponse.json()) as GoogleTokenResponse;
    if (!tokenData.access_token) {
      throw new UnauthorizedException(
        tokenData.error ?? 'Google did not return an access token.',
      );
    }

    const userInfoResponse = await fetch(GOOGLE_USERINFO_URL, {
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
        Accept: 'application/json',
      },
    });

    if (!userInfoResponse.ok) {
      throw new UnauthorizedException(
        'Failed to retrieve user profile from Google.',
      );
    }

    const userInfo = (await userInfoResponse.json()) as GoogleUserInfoResponse;

    if (!userInfo.email) {
      throw new BadRequestException('Google account has no email address.');
    }

    const name = (userInfo.name?.trim() || userInfo.email.split('@')[0]).slice(
      0,
      50,
    );

    return {
      provider: 'google',
      providerUserId: userInfo.sub,
      email: userInfo.email,
      name,
    };
  }

  async handleGithubCallback(code: string): Promise<OAuthProfile> {
    const clientId = this.configService.get<string>('GITHUB_CLIENT_ID');
    const clientSecret = this.configService.get<string>('GITHUB_CLIENT_SECRET');
    const callbackUrl = this.getCallbackUrl('github');

    if (!clientId || !clientSecret) {
      throw new InternalServerErrorException('GitHub OAuth is not configured.');
    }

    const tokenResponse = await fetch(GITHUB_TOKEN_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code,
        redirect_uri: callbackUrl,
      }),
    });

    if (!tokenResponse.ok) {
      throw new UnauthorizedException(
        'Failed to exchange authorization code with GitHub.',
      );
    }

    const tokenData = (await tokenResponse.json()) as GitHubTokenResponse;
    if (!tokenData.access_token) {
      throw new UnauthorizedException(
        tokenData.error_description ??
          tokenData.error ??
          'GitHub did not return an access token.',
      );
    }

    const userResponse = await fetch(GITHUB_USER_URL, {
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
        Accept: 'application/json',
        'User-Agent': 'Nebula-Web',
      },
    });

    if (!userResponse.ok) {
      throw new UnauthorizedException(
        'Failed to retrieve user profile from GitHub.',
      );
    }

    const userData = (await userResponse.json()) as GitHubUserResponse;
    let email = userData.email;

    if (!email) {
      email = await this.fetchGithubPrimaryEmail(tokenData.access_token);
    }

    if (!email) {
      throw new BadRequestException(
        'GitHub account has no verified email address.',
      );
    }

    const name = (userData.name?.trim() || userData.login).slice(0, 50);

    return {
      provider: 'github',
      providerUserId: String(userData.id),
      email,
      name,
    };
  }

  private async fetchGithubPrimaryEmail(
    accessToken: string,
  ): Promise<string | null> {
    try {
      const response = await fetch(GITHUB_EMAILS_URL, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: 'application/json',
          'User-Agent': 'Nebula-Web',
        },
      });

      if (!response.ok) return null;

      const emails = (await response.json()) as GitHubEmailResponse[];
      const verifiedPrimary = emails.find(
        (item) => item.primary && item.verified,
      );
      if (verifiedPrimary) return verifiedPrimary.email;

      const anyVerified = emails.find((item) => item.verified);
      return anyVerified?.email ?? emails[0]?.email ?? null;
    } catch {
      return null;
    }
  }

  private getCallbackUrl(provider: OAuthProvider): string {
    const port = this.configService.get<number>('PORT') ?? 3001;
    const baseUrl =
      this.configService.get<string>('BACKEND_URL') ??
      `http://localhost:${port}`;
    return `${baseUrl}/auth/${provider}/callback`;
  }
}
