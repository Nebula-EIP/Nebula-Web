import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import type { PublicUser, UserWithPassword } from './user.types';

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
}
