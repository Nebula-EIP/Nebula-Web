import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Prisma } from '../generated/prisma/client';
import { argon2id, hash, verify } from 'argon2';
import { UsersService } from '../users/users.service';
import type { PublicUser } from '../users/user.types';
import { SignInDto } from './dto/sign-in.dto';
import { SignUpDto } from './dto/sign-up.dto';
import type { SessionPayload } from './auth.types';
import type { OAuthProfile } from './oauth.types';

const passwordHashOptions = {
  type: argon2id,
  memoryCost: 19_456,
  timeCost: 2,
  parallelism: 1,
} as const;

export type AuthenticationResult = Readonly<{
  user: PublicUser;
  sessionToken: string;
}>;

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async signUp(input: SignUpDto): Promise<AuthenticationResult> {
    const email = normalizeEmail(input.email);
    const existingUser = await this.usersService.findByEmail(email);

    if (existingUser) {
      throw emailAlreadyExists();
    }

    const passwordHash = await hash(input.password, passwordHashOptions);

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
      !(await verify(user.passwordHash, input.password))
    ) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    const publicUser: PublicUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    };
    return this.createAuthenticationResult(publicUser);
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

      const publicUser: PublicUser = {
        id: existingUser.id,
        name: existingUser.name,
        email: existingUser.email,
        createdAt: existingUser.createdAt,
      };

      return this.createAuthenticationResult(publicUser);
    }

    const newUser = await this.usersService.createWithOAuth({
      name: profile.name,
      email,
      provider: profile.provider,
      providerUserId: profile.providerUserId,
    });

    return this.createAuthenticationResult(newUser);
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
