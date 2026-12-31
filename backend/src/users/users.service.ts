import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { OAuthProvider } from '../auth/oauth.types';
import { hashPassword, verifyPassword } from '../auth/password-hash';
import { PrismaService } from '../database/prisma.service';
import { Prisma } from '../generated/prisma/client';
import { UpdatePasswordDto } from './dto/update-password.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import type {
  LinkedOAuthAccount,
  PasswordResetTokenRecord,
  PublicUser,
  UserWithPassword,
} from './user.types';

const userAccountSelect = {
  id: true,
  name: true,
  email: true,
  bio: true,
  avatarUrl: true,
  passwordHash: true,
  createdAt: true,
} as const;

type SelectedUserAccount = {
  id: string;
  name: string;
  email: string;
  bio: string | null;
  avatarUrl: string | null;
  passwordHash: string | null;
  createdAt: Date;
};

const VALID_OAUTH_PROVIDERS: readonly OAuthProvider[] = ['google', 'github'];

function isOAuthProvider(provider: string): provider is OAuthProvider {
  return (VALID_OAUTH_PROVIDERS as readonly string[]).includes(provider);
}

export function toPublicUser(user: SelectedUserAccount): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    bio: user.bio,
    avatarUrl: user.avatarUrl,
    hasPassword: user.passwordHash !== null,
    createdAt: user.createdAt,
  };
}

function toUserWithPassword(user: SelectedUserAccount): UserWithPassword {
  return {
    ...toPublicUser(user),
    passwordHash: user.passwordHash,
  };
}

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findByEmail(email: string): Promise<UserWithPassword | null> {
    const user = await this.prisma.user.findUnique({
      where: { email },
      select: userAccountSelect,
    });

    return user ? toUserWithPassword(user) : null;
  }

  async findPublicById(id: string): Promise<PublicUser | null> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: userAccountSelect,
    });

    return user ? toPublicUser(user) : null;
  }

  async create(input: {
    name: string;
    email: string;
    passwordHash?: string | null;
  }): Promise<PublicUser> {
    const user = await this.prisma.user.create({
      data: input,
      select: userAccountSelect,
    });

    return toPublicUser(user);
  }

  async findOAuthAccount(
    provider: string,
    providerUserId: string,
  ): Promise<PublicUser | null> {
    const account = await this.prisma.oAuthAccount.findUnique({
      where: {
        provider_providerUserId: {
          provider,
          providerUserId,
        },
      },
      select: {
        user: {
          select: userAccountSelect,
        },
      },
    });

    return account?.user ? toPublicUser(account.user) : null;
  }

  async linkOAuthAccount(input: {
    userId: string;
    provider: string;
    providerUserId: string;
  }): Promise<void> {
    await this.prisma.oAuthAccount.create({
      data: {
        provider: input.provider,
        providerUserId: input.providerUserId,
        userId: input.userId,
      },
    });
  }

  async createWithOAuth(input: {
    name: string;
    email: string;
    provider: string;
    providerUserId: string;
  }): Promise<PublicUser> {
    const user = await this.prisma.user.create({
      data: {
        name: input.name,
        email: input.email,
        passwordHash: null,
        oauthAccounts: {
          create: {
            provider: input.provider,
            providerUserId: input.providerUserId,
          },
        },
      },
      select: userAccountSelect,
    });

    return toPublicUser(user);
  }

  async updateProfile(
    userId: string,
    input: UpdateProfileDto,
  ): Promise<PublicUser> {
    const data: Prisma.UserUpdateInput = {};

    if (input.name !== undefined) {
      data.name = input.name;
    }
    if (input.bio !== undefined) {
      data.bio = input.bio;
    }
    if (input.avatarUrl !== undefined) {
      data.avatarUrl = input.avatarUrl;
    }

    try {
      const updated = await this.prisma.user.update({
        where: { id: userId },
        data,
        select: userAccountSelect,
      });

      return toPublicUser(updated);
    } catch (error: unknown) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new UnauthorizedException('Your session is invalid or expired.');
      }

      throw error;
    }
  }

  async updatePassword(
    userId: string,
    input: UpdatePasswordDto,
  ): Promise<void> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        passwordHash: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException('Your session is invalid or expired.');
    }

    if (user.passwordHash !== null) {
      if (!input.currentPassword) {
        throw new BadRequestException({
          code: 'CURRENT_PASSWORD_REQUIRED',
          message: 'Your current password is required to set a new password.',
        });
      }

      const matchesCurrent = await verifyPassword(
        user.passwordHash,
        input.currentPassword,
      );

      if (!matchesCurrent) {
        throw new BadRequestException({
          code: 'INVALID_CURRENT_PASSWORD',
          message: 'Your current password is incorrect.',
        });
      }

      if (input.currentPassword === input.newPassword) {
        throw new BadRequestException({
          code: 'PASSWORD_UNCHANGED',
          message:
            'Your new password must be different from your current password.',
        });
      }
    }

    const nextPasswordHash = await hashPassword(input.newPassword);
    const now = new Date();

    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: userId },
        data: { passwordHash: nextPasswordHash },
      }),
      this.prisma.passwordResetToken.updateMany({
        where: {
          userId,
          usedAt: null,
        },
        data: {
          usedAt: now,
        },
      }),
    ]);
  }

  async listLinkedOAuthAccounts(userId: string): Promise<LinkedOAuthAccount[]> {
    const accounts = await this.prisma.oAuthAccount.findMany({
      where: { userId },
      orderBy: { createdAt: 'asc' },
      select: {
        provider: true,
        createdAt: true,
      },
    });

    return accounts
      .filter(
        (account): account is { provider: OAuthProvider; createdAt: Date } =>
          isOAuthProvider(account.provider),
      )
      .map((account) => ({
        provider: account.provider,
        connectedAt: account.createdAt,
      }));
  }

  async deleteAccount(userId: string): Promise<void> {
    try {
      await this.prisma.user.delete({
        where: { id: userId },
      });
    } catch (error: unknown) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        return;
      }

      throw error;
    }
  }

  async createPasswordResetToken(input: {
    userId: string;
    tokenHash: string;
    expiresAt: Date;
  }): Promise<void> {
    const now = new Date();

    await this.prisma.$transaction([
      this.prisma.passwordResetToken.updateMany({
        where: {
          userId: input.userId,
          usedAt: null,
        },
        data: {
          usedAt: now,
        },
      }),
      this.prisma.passwordResetToken.create({
        data: {
          userId: input.userId,
          tokenHash: input.tokenHash,
          expiresAt: input.expiresAt,
        },
      }),
    ]);
  }

  async findActivePasswordResetTokenByHash(
    tokenHash: string,
    now: Date,
  ): Promise<PasswordResetTokenRecord | null> {
    const record = await this.prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      select: {
        id: true,
        userId: true,
        tokenHash: true,
        expiresAt: true,
        usedAt: true,
      },
    });

    if (!record || record.usedAt !== null || record.expiresAt <= now) {
      return null;
    }

    return record;
  }

  async consumePasswordResetTokenAndUpdatePassword(input: {
    tokenId: string;
    userId: string;
    passwordHash: string;
    now: Date;
  }): Promise<boolean> {
    return this.prisma.$transaction(async (tx) => {
      const consumed = await tx.passwordResetToken.updateMany({
        where: {
          id: input.tokenId,
          userId: input.userId,
          usedAt: null,
          expiresAt: {
            gt: input.now,
          },
        },
        data: {
          usedAt: input.now,
        },
      });

      if (consumed.count !== 1) {
        return false;
      }

      await tx.passwordResetToken.updateMany({
        where: {
          userId: input.userId,
          usedAt: null,
        },
        data: {
          usedAt: input.now,
        },
      });

      await tx.user.update({
        where: {
          id: input.userId,
        },
        data: {
          passwordHash: input.passwordHash,
        },
      });

      return true;
    });
  }
}
