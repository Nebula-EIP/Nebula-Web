import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import type {
  PasswordResetTokenRecord,
  PublicUser,
  UserWithPassword,
} from './user.types';

const publicUserSelect = {
  id: true,
  name: true,
  email: true,
  createdAt: true,
} as const;

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  findByEmail(email: string): Promise<UserWithPassword | null> {
    return this.prisma.user.findUnique({
      where: { email },
      select: {
        ...publicUserSelect,
        passwordHash: true,
      },
    });
  }

  findPublicById(id: string): Promise<PublicUser | null> {
    return this.prisma.user.findUnique({
      where: { id },
      select: publicUserSelect,
    });
  }

  create(input: {
    name: string;
    email: string;
    passwordHash?: string | null;
  }): Promise<PublicUser> {
    return this.prisma.user.create({
      data: input,
      select: publicUserSelect,
    });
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
          select: publicUserSelect,
        },
      },
    });

    return account?.user ?? null;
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

  createWithOAuth(input: {
    name: string;
    email: string;
    provider: string;
    providerUserId: string;
  }): Promise<PublicUser> {
    return this.prisma.user.create({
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
      select: publicUserSelect,
    });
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
