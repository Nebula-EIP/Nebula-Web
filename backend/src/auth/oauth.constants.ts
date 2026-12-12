import type { CookieOptions } from 'express';

export const OAUTH_STATE_COOKIE_NAME = 'nebula_oauth_state';
export const OAUTH_STATE_DURATION_SECONDS = 10 * 60; // 10 minutes

export function createOAuthStateCookieOptions(
  production: boolean,
): CookieOptions {
  return {
    httpOnly: true,
    maxAge: OAUTH_STATE_DURATION_SECONDS * 1000,
    path: '/auth',
    sameSite: 'lax',
    secure: production,
  };
}

export const GOOGLE_AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
export const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token';
export const GOOGLE_USERINFO_URL =
  'https://www.googleapis.com/oauth2/v3/userinfo';
export const GOOGLE_SCOPES = ['openid', 'email', 'profile'].join(' ');

export const GITHUB_AUTH_URL = 'https://github.com/login/oauth/authorize';
export const GITHUB_TOKEN_URL = 'https://github.com/login/oauth/access_token';
export const GITHUB_USER_URL = 'https://api.github.com/user';
export const GITHUB_EMAILS_URL = 'https://api.github.com/user/emails';
export const GITHUB_SCOPES = ['read:user', 'user:email'].join(' ');
