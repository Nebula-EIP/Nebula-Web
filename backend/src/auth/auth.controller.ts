import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiFoundResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { randomBytes } from 'node:crypto';
import { PublicUserDto } from '../users/dto/public-user.dto';
import type { PublicUser } from '../users/user.types';
import {
  createSessionCookieOptions,
  SESSION_COOKIE_NAME,
} from './auth.constants';
import { AuthService } from './auth.service';
import type { AuthenticatedRequest } from './auth.types';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { SignInDto } from './dto/sign-in.dto';
import { SignUpDto } from './dto/sign-up.dto';
import {
  createOAuthStateCookieOptions,
  OAUTH_STATE_COOKIE_NAME,
} from './oauth.constants';
import { OAuthService } from './oauth.service';
import type { OAuthProvider } from './oauth.types';
import { SessionAuthGuard } from './session-auth.guard';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  private readonly production: boolean;
  private readonly frontendUrl: string;

  constructor(
    private readonly authService: AuthService,
    private readonly oauthService: OAuthService,
    configService: ConfigService,
  ) {
    this.production = configService.get<string>('NODE_ENV') === 'production';
    this.frontendUrl = configService.getOrThrow<string>('FRONTEND_URL');
  }

  @Post('sign-up')
  @ApiOperation({ summary: 'Register a new account with email and password' })
  @ApiCreatedResponse({
    description: 'Account created and HTTP-only session cookie set.',
    type: PublicUserDto,
  })
  @ApiBadRequestResponse({
    description: 'Request body failed validation rules.',
  })
  @ApiConflictResponse({
    description:
      'An account already exists for this email address (EMAIL_ALREADY_EXISTS).',
  })
  async signUp(
    @Body() input: SignUpDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<PublicUser> {
    const result = await this.authService.signUp(input);
    this.setSessionCookie(response, result.sessionToken);
    return result.user;
  }

  @Post('sign-in')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Sign in with email and password' })
  @ApiOkResponse({
    description: 'Authenticated successfully and HTTP-only session cookie set.',
    type: PublicUserDto,
  })
  @ApiBadRequestResponse({
    description: 'Request body failed validation rules.',
  })
  @ApiUnauthorizedResponse({
    description: 'Invalid email or password.',
  })
  async signIn(
    @Body() input: SignInDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<PublicUser> {
    const result = await this.authService.signIn(input);
    this.setSessionCookie(response, result.sessionToken);
    return result.user;
  }

  @Post('sign-out')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Sign out and clear the session cookie' })
  @ApiNoContentResponse({
    description: 'Session cookie cleared.',
  })
  signOut(@Res({ passthrough: true }) response: Response): void {
    response.clearCookie(
      SESSION_COOKIE_NAME,
      createSessionCookieOptions(this.production),
    );
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Request a password reset email link' })
  @ApiNoContentResponse({
    description:
      'If a matching account exists, a password reset link has been sent.',
  })
  @ApiBadRequestResponse({
    description: 'Request body failed validation rules.',
  })
  async forgotPassword(@Body() input: ForgotPasswordDto): Promise<void> {
    await this.authService.requestPasswordReset(input);
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Reset account password using a single-use recovery token',
  })
  @ApiNoContentResponse({
    description: 'Password updated and recovery token invalidated.',
  })
  @ApiBadRequestResponse({
    description:
      'Request body failed validation rules, or the reset token is invalid, expired, or already used (INVALID_OR_EXPIRED_RESET_TOKEN).',
  })
  async resetPassword(@Body() input: ResetPasswordDto): Promise<void> {
    await this.authService.resetPassword(input);
  }

  @Get('me')
  @UseGuards(SessionAuthGuard)
  @ApiCookieAuth(SESSION_COOKIE_NAME)
  @ApiOperation({ summary: 'Get the currently authenticated user' })
  @ApiOkResponse({
    description: 'Authenticated user public profile.',
    type: PublicUserDto,
  })
  @ApiUnauthorizedResponse({
    description: 'Missing, invalid, or expired session cookie.',
  })
  getCurrentUser(@Req() request: AuthenticatedRequest): PublicUser {
    return request.user;
  }

  @Get('google')
  @ApiOperation({ summary: 'Initiate Google OAuth2 authorization redirect' })
  @ApiQuery({
    name: 'intent',
    required: false,
    enum: ['login', 'link'],
    description:
      'Use "link" when connecting Google from /settings on an already authenticated session.',
  })
  @ApiFoundResponse({
    description:
      'Sets OAuth CSRF state cookie and redirects to Google authorization screen.',
  })
  async initiateGoogle(
    @Req() request: Request,
    @Res() response: Response,
    @Query('intent') intent?: string,
  ): Promise<void> {
    await this.handleOAuthInitiate('google', request, response, intent);
  }

  @Get('google/callback')
  @ApiOperation({ summary: 'Handle Google OAuth2 callback' })
  @ApiQuery({
    name: 'code',
    required: false,
    type: String,
    description: 'Authorization code returned by Google.',
  })
  @ApiQuery({
    name: 'state',
    required: false,
    type: String,
    description: 'CSRF protection state token.',
  })
  @ApiQuery({
    name: 'error',
    required: false,
    type: String,
    description: 'OAuth error code if authorization was denied.',
  })
  @ApiFoundResponse({
    description:
      'Validates OAuth state, sets session cookie on success, and redirects to the frontend.',
  })
  async handleGoogleCallback(
    @Req() request: Request,
    @Res() response: Response,
    @Query('code') code?: string,
    @Query('state') state?: string,
    @Query('error') error?: string,
  ): Promise<void> {
    await this.handleOAuthCallback(
      'google',
      request,
      response,
      code,
      state,
      error,
    );
  }

  @Get('github')
  @ApiOperation({ summary: 'Initiate GitHub OAuth2 authorization redirect' })
  @ApiQuery({
    name: 'intent',
    required: false,
    enum: ['login', 'link'],
    description:
      'Use "link" when connecting GitHub from /settings on an already authenticated session.',
  })
  @ApiFoundResponse({
    description:
      'Sets OAuth CSRF state cookie and redirects to GitHub authorization screen.',
  })
  async initiateGithub(
    @Req() request: Request,
    @Res() response: Response,
    @Query('intent') intent?: string,
  ): Promise<void> {
    await this.handleOAuthInitiate('github', request, response, intent);
  }

  @Get('github/callback')
  @ApiOperation({ summary: 'Handle GitHub OAuth2 callback' })
  @ApiQuery({
    name: 'code',
    required: false,
    type: String,
    description: 'Authorization code returned by GitHub.',
  })
  @ApiQuery({
    name: 'state',
    required: false,
    type: String,
    description: 'CSRF protection state token.',
  })
  @ApiQuery({
    name: 'error',
    required: false,
    type: String,
    description: 'OAuth error code if authorization was denied.',
  })
  @ApiFoundResponse({
    description:
      'Validates OAuth state, sets session cookie on success, and redirects to the frontend.',
  })
  async handleGithubCallback(
    @Req() request: Request,
    @Res() response: Response,
    @Query('code') code?: string,
    @Query('state') state?: string,
    @Query('error') error?: string,
  ): Promise<void> {
    await this.handleOAuthCallback(
      'github',
      request,
      response,
      code,
      state,
      error,
    );
  }

  private async handleOAuthInitiate(
    provider: OAuthProvider,
    request: Request,
    response: Response,
    intent?: string,
  ): Promise<void> {
    const isLinking = intent === 'link';

    if (isLinking) {
      const currentUser = await this.readOptionalSessionUser(request);
      if (!currentUser) {
        response.redirect(
          `${this.frontendUrl}/sign-in?oauth_error=${encodeURIComponent('Please sign in before connecting an OAuth account.')}`,
        );
        return;
      }
    }

    const nonce = randomBytes(32).toString('hex');
    const state = isLinking ? `link.${nonce}` : nonce;
    response.cookie(
      OAUTH_STATE_COOKIE_NAME,
      state,
      createOAuthStateCookieOptions(this.production),
    );

    const authorizationUrl = this.oauthService.getAuthorizationUrl(
      provider,
      state,
    );
    response.redirect(authorizationUrl);
  }

  private async handleOAuthCallback(
    provider: OAuthProvider,
    request: Request,
    response: Response,
    code?: string,
    state?: string,
    error?: string,
  ): Promise<void> {
    const cookies = readRequestCookies(request);
    const cookieState = cookies?.[OAUTH_STATE_COOKIE_NAME];
    const isLinking = Boolean(cookieState?.startsWith('link.'));
    const errorRedirectBase = isLinking
      ? `${this.frontendUrl}/settings`
      : `${this.frontendUrl}/sign-in`;

    response.clearCookie(
      OAUTH_STATE_COOKIE_NAME,
      createOAuthStateCookieOptions(this.production),
    );

    if (error || !code) {
      const message = error || 'Authentication was cancelled.';
      response.redirect(
        `${errorRedirectBase}?oauth_error=${encodeURIComponent(message)}`,
      );
      return;
    }

    if (!state || !cookieState || state !== cookieState) {
      response.redirect(
        `${errorRedirectBase}?oauth_error=${encodeURIComponent('Invalid OAuth state. Please try again.')}`,
      );
      return;
    }

    try {
      const profile =
        provider === 'google'
          ? await this.oauthService.handleGoogleCallback(code)
          : await this.oauthService.handleGithubCallback(code);

      if (isLinking) {
        const currentUser = await this.readOptionalSessionUser(request);
        if (!currentUser) {
          response.redirect(
            `${this.frontendUrl}/sign-in?oauth_error=${encodeURIComponent('Your session expired. Please sign in and try again.')}`,
          );
          return;
        }

        await this.authService.linkOAuthToUser(currentUser.id, profile);
        response.redirect(
          `${this.frontendUrl}/settings?oauth_linked=${encodeURIComponent(provider)}`,
        );
        return;
      }

      const result = await this.authService.handleOAuthLogin(profile);
      this.setSessionCookie(response, result.sessionToken);
      response.redirect(this.frontendUrl);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'OAuth authentication failed.';
      response.redirect(
        `${errorRedirectBase}?oauth_error=${encodeURIComponent(message)}`,
      );
    }
  }

  private async readOptionalSessionUser(
    request: Request,
  ): Promise<PublicUser | null> {
    const sessionToken = readRequestCookies(request)?.[SESSION_COOKIE_NAME];
    if (!sessionToken) {
      return null;
    }

    try {
      return await this.authService.getUserFromSession(sessionToken);
    } catch {
      return null;
    }
  }

  private setSessionCookie(response: Response, sessionToken: string): void {
    response.cookie(
      SESSION_COOKIE_NAME,
      sessionToken,
      createSessionCookieOptions(this.production),
    );
  }
}

function readRequestCookies(
  request: Request,
): Record<string, string> | undefined {
  return (request as unknown as { cookies?: Record<string, string> }).cookies;
}
