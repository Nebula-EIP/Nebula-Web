import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { SESSION_COOKIE_NAME } from './auth.constants';
import type { AuthenticatedRequest } from './auth.types';
import type { Request } from 'express';

@Injectable()
export class SessionAuthGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const cookies = (request as unknown as { cookies?: unknown }).cookies;
    const sessionToken = readCookie(cookies, SESSION_COOKIE_NAME);

    if (!sessionToken) {
      throw new UnauthorizedException('Authentication is required.');
    }

    const authenticatedRequest = request as AuthenticatedRequest;
    authenticatedRequest.user =
      await this.authService.getUserFromSession(sessionToken);
    return true;
  }
}

function readCookie(cookies: unknown, name: string): string | undefined {
  if (!cookies || typeof cookies !== 'object') return undefined;

  const value = (cookies as Record<string, unknown>)[name];
  return typeof value === 'string' ? value : undefined;
}
