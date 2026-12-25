import type { CookieOptions } from 'express';

export const SESSION_COOKIE_NAME = 'nebula_session';
export const SESSION_DURATION_SECONDS = 60 * 60;
export const PASSWORD_RESET_TOKEN_DURATION_SECONDS = 60 * 60;

export function createSessionCookieOptions(production: boolean): CookieOptions {
  return {
    httpOnly: true,
    maxAge: SESSION_DURATION_SECONDS * 1000,
    path: '/',
    sameSite: 'lax',
    secure: production,
  };
}
