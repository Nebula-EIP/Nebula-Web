import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { createHash, randomBytes } from 'node:crypto';
import { Prisma } from '../generated/prisma/client';
import { MailService } from '../mail/mail.service';
import { toPublicUser, UsersService } from '../users/users.service';
import type { PublicUser } from '../users/user.types';
import { PASSWORD_RESET_TOKEN_DURATION_SECONDS } from './auth.constants';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { SignInDto } from './dto/sign-in.dto';
import { SignUpDto } from './dto/sign-up.dto';
import type { SessionPayload } from './auth.types';
import type { OAuthProfile } from './oauth.types';
import { hashPassword, verifyPassword } from './password-hash';

export type AuthenticationResult = Readonly<{
  user: PublicUser;
  sessionToken: string;
}>;

@Injectable()
export class AuthService {
  private readonly frontendUrl: string;

  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly mailService: MailService,
    configService: ConfigService,
  ) {
    this.frontendUrl = configService.getOrThrow<string>('FRONTEND_URL');
  }

  async signUp(input: SignUpDto): Promise<AuthenticationResult> {
    const email = normalizeEmail(input.email);
    const existingUser = await this.usersService.findByEmail(email);

    if (existingUser) {
      throw emailAlreadyExists();
    }

    const passwordHash = await hashPassword(input.password);

    try {
      const user = await this.usersService.create({
        name: input.name.trim(),
        email,
        passwordHash,
      });

      return this.createAuthenticationResult(user);
    } catch (error: unknown) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw emailAlreadyExists();
      }

      throw error;
    }
  }

  async signIn(input: SignInDto): Promise<AuthenticationResult> {
    const user = await this.usersService.findByEmail(
      normalizeEmail(input.email),
    );

    if (
      !user ||
      !user.passwordHash ||
      !(await verifyPassword(user.passwordHash, input.password))
    ) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    return this.createAuthenticationResult(toPublicUser(user));
  }

  async handleOAuthLogin(profile: OAuthProfile): Promise<AuthenticationResult> {
    const email = normalizeEmail(profile.email);

    const existingOAuthUser = await this.usersService.findOAuthAccount(
      profile.provider,
      profile.providerUserId,
    );

    if (existingOAuthUser) {
      return this.createAuthenticationResult(existingOAuthUser);
    }

    const existingUser = await this.usersService.findByEmail(email);

    if (existingUser) {
      await this.usersService.linkOAuthAccount({
        userId: existingUser.id,
        provider: profile.provider,
        providerUserId: profile.providerUserId,
      });

      return this.createAuthenticationResult(toPublicUser(existingUser));
    }

    const newUser = await this.usersService.createWithOAuth({
      name: profile.name,
      email,
      provider: profile.provider,
      providerUserId: profile.providerUserId,
    });

    return this.createAuthenticationResult(newUser);
  }

  async linkOAuthToUser(userId: string, profile: OAuthProfile): Promise<void> {
    const providerLabel = profile.provider === 'google' ? 'Google' : 'GitHub';
    const existingOAuthOwner = await this.usersService.findOAuthAccount(
      profile.provider,
      profile.providerUserId,
    );

    if (existingOAuthOwner) {
      if (existingOAuthOwner.id === userId) {
        return;
      }

      throw new ConflictException(
        `This ${providerLabel} account is already linked to another Nebula account.`,
      );
    }

    const linkedProviders =
      await this.usersService.listLinkedOAuthAccounts(userId);
    if (linkedProviders.some((item) => item.provider === profile.provider)) {
      throw new ConflictException(
        `A ${providerLabel} account is already connected to your profile.`,
      );
    }

    const email = normalizeEmail(profile.email);
    const emailOwner = await this.usersService.findByEmail(email);

    if (emailOwner && emailOwner.id !== userId) {
      throw new ConflictException(
        `The email address on this ${providerLabel} account is already associated with another Nebula account.`,
      );
    }

    try {
      await this.usersService.linkOAuthAccount({
        userId,
        provider: profile.provider,
        providerUserId: profile.providerUserId,
      });
    } catch (error: unknown) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          `This ${providerLabel} account is already linked to another Nebula account.`,
        );
      }

      throw error;
    }
  }

  async getUserFromSession(sessionToken: string): Promise<PublicUser> {
    let payload: SessionPayload;

    try {
      payload = await this.jwtService.verifyAsync<SessionPayload>(sessionToken);
    } catch {
      throw new UnauthorizedException('Your session is invalid or expired.');
    }

    const user = await this.usersService.findPublicById(payload.sub);

    if (!user) {
      throw new UnauthorizedException('Your session is invalid or expired.');
    }

    return user;
  }

  async requestPasswordReset(input: ForgotPasswordDto): Promise<void> {
    const email = normalizeEmail(input.email);
    const user = await this.usersService.findByEmail(email);

    if (!user) {
      return;
    }

    const rawToken = randomBytes(32).toString('hex');
    const tokenHash = hashPasswordResetToken(rawToken);
    const expiresAt = new Date(
      Date.now() + PASSWORD_RESET_TOKEN_DURATION_SECONDS * 1000,
    );

    await this.usersService.createPasswordResetToken({
      userId: user.id,
      tokenHash,
      expiresAt,
    });

    const resetUrl = new URL('/reset-password', this.frontendUrl);
    resetUrl.searchParams.set('token', rawToken);

    await this.mailService.sendPasswordResetEmail({
      to: user.email,
      name: user.name,
      resetUrl: resetUrl.toString(),
      expiresInMinutes: Math.floor(PASSWORD_RESET_TOKEN_DURATION_SECONDS / 60),
    });
  }

  async resetPassword(input: ResetPasswordDto): Promise<void> {
    const rawToken = input.token.trim();

    if (!rawToken) {
      throw invalidOrExpiredResetToken();
    }

    const tokenHash = hashPasswordResetToken(rawToken);
    const tokenRecord =
      await this.usersService.findActivePasswordResetTokenByHash(
        tokenHash,
        new Date(),
      );

    if (!tokenRecord) {
      throw invalidOrExpiredResetToken();
    }

    const passwordHash = await hashPassword(input.password);
    const updated =
      await this.usersService.consumePasswordResetTokenAndUpdatePassword({
        tokenId: tokenRecord.id,
        userId: tokenRecord.userId,
        passwordHash,
        now: new Date(),
      });

    if (!updated) {
      throw invalidOrExpiredResetToken();
    }
  }

  private async createAuthenticationResult(
    user: PublicUser,
  ): Promise<AuthenticationResult> {
    const sessionToken = await this.jwtService.signAsync<SessionPayload>({
      sub: user.id,
    });

    return { user, sessionToken };
  }
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function emailAlreadyExists(): ConflictException {
  return new ConflictException({
    code: 'EMAIL_ALREADY_EXISTS',
    message: 'An account already exists for this email address.',
  });
}

function invalidOrExpiredResetToken(): BadRequestException {
  return new BadRequestException({
    code: 'INVALID_OR_EXPIRED_RESET_TOKEN',
    message: 'This password reset link is invalid or has expired.',
  });
}

export function hashPasswordResetToken(rawToken: string): string {
  return createHash('sha256').update(rawToken).digest('hex');
}
