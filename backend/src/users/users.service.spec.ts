import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { hashPassword, verifyPassword } from '../auth/password-hash';
import { PrismaService } from '../database/prisma.service';
import { Prisma } from '../generated/prisma/client';
import { UsersService } from './users.service';

describe('UsersService', () => {
  let usersService: UsersService;
  let userUpdateMock: jest.Mock;
  let userFindUniqueMock: jest.Mock;
  let userDeleteMock: jest.Mock;
  let oAuthFindManyMock: jest.Mock;
  let resetTokenUpdateManyMock: jest.Mock;
  let transactionMock: jest.Mock;

  const mockDate = new Date('2026-12-31T12:00:00.000Z');

  beforeEach(() => {
    userUpdateMock = jest.fn();
    userFindUniqueMock = jest.fn();
    userDeleteMock = jest.fn();
    oAuthFindManyMock = jest.fn();
    resetTokenUpdateManyMock = jest.fn().mockResolvedValue({ count: 0 });
    transactionMock = jest.fn((operations: unknown) =>
      Array.isArray(operations) ? Promise.all(operations) : Promise.resolve(),
    );

    const prismaMock = {
      user: {
        update: userUpdateMock,
        findUnique: userFindUniqueMock,
        delete: userDeleteMock,
      },
      oAuthAccount: {
        findMany: oAuthFindManyMock,
      },
      passwordResetToken: {
        updateMany: resetTokenUpdateManyMock,
      },
      $transaction: transactionMock,
    } as unknown as PrismaService;

    usersService = new UsersService(prismaMock);
  });

  describe('updateProfile', () => {
    it('updates provided profile fields and maps hasPassword without leaking passwordHash', async () => {
      userUpdateMock.mockResolvedValue({
        id: 'user-uuid-1',
        name: 'Ada Byron',
        email: 'ada@example.com',
        bio: 'Modular C++23 nodal architect.',
        avatarUrl: 'https://example.com/ada.png',
        passwordHash: 'argon2-hash',
        createdAt: mockDate,
      });

      const result = await usersService.updateProfile('user-uuid-1', {
        name: 'Ada Byron',
        bio: 'Modular C++23 nodal architect.',
        avatarUrl: 'https://example.com/ada.png',
      });

      expect(userUpdateMock).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'user-uuid-1' },
          data: {
            name: 'Ada Byron',
            bio: 'Modular C++23 nodal architect.',
            avatarUrl: 'https://example.com/ada.png',
          },
        }),
      );
      expect(result).toEqual({
        id: 'user-uuid-1',
        name: 'Ada Byron',
        email: 'ada@example.com',
        bio: 'Modular C++23 nodal architect.',
        avatarUrl: 'https://example.com/ada.png',
        hasPassword: true,
        createdAt: mockDate,
      });
      expect(result).not.toHaveProperty('passwordHash');
    });

    it('throws UnauthorizedException if the user no longer exists (P2025)', async () => {
      userUpdateMock.mockRejectedValue(
        new Prisma.PrismaClientKnownRequestError('Record not found', {
          code: 'P2025',
          clientVersion: '7.9.1',
        }),
      );

      await expect(
        usersService.updateProfile('missing-user', { name: 'Ada' }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('updatePassword', () => {
    it('verifies currentPassword, hashes newPassword with Argon2id, and invalidates reset tokens for credential accounts', async () => {
      const currentHash = await hashPassword('CurrentStrongPassword123!');
      userFindUniqueMock.mockResolvedValue({
        id: 'user-uuid-1',
        passwordHash: currentHash,
      });
      userUpdateMock.mockResolvedValue({ id: 'user-uuid-1' });

      await usersService.updatePassword('user-uuid-1', {
        currentPassword: 'CurrentStrongPassword123!',
        newPassword: 'UpdatedStrongPassword456!',
      });

      expect(userUpdateMock).toHaveBeenCalledTimes(1);
      const updateArg = (
        userUpdateMock as jest.MockedFunction<
          (arg: {
            where: { id: string };
            data: { passwordHash: string };
          }) => Promise<unknown>
        >
      ).mock.calls[0]?.[0];
      if (!updateArg) {
        throw new Error('Expected user.update to be called.');
      }

      expect(updateArg.where.id).toBe('user-uuid-1');
      expect(
        await verifyPassword(
          updateArg.data.passwordHash,
          'UpdatedStrongPassword456!',
        ),
      ).toBe(true);
      expect(resetTokenUpdateManyMock).toHaveBeenCalledTimes(1);
    });

    it('rejects missing, wrong, or unchanged passwords on accounts that already have a password', async () => {
      const currentHash = await hashPassword('CurrentStrongPassword123!');
      userFindUniqueMock.mockResolvedValue({
        id: 'user-uuid-1',
        passwordHash: currentHash,
      });

      await expect(
        usersService.updatePassword('user-uuid-1', {
          newPassword: 'UpdatedStrongPassword456!',
        }),
      ).rejects.toThrow(BadRequestException);

      await expect(
        usersService.updatePassword('user-uuid-1', {
          currentPassword: 'WrongPassword123!',
          newPassword: 'UpdatedStrongPassword456!',
        }),
      ).rejects.toThrow(BadRequestException);

      await expect(
        usersService.updatePassword('user-uuid-1', {
          currentPassword: 'CurrentStrongPassword123!',
          newPassword: 'CurrentStrongPassword123!',
        }),
      ).rejects.toThrow(BadRequestException);

      expect(userUpdateMock).not.toHaveBeenCalled();
    });

    it('sets an initial password without requiring currentPassword for OAuth-only accounts', async () => {
      userFindUniqueMock.mockResolvedValue({
        id: 'oauth-user-1',
        passwordHash: null,
      });
      userUpdateMock.mockResolvedValue({ id: 'oauth-user-1' });

      await usersService.updatePassword('oauth-user-1', {
        newPassword: 'InitialStrongPassword123!',
      });

      expect(userUpdateMock).toHaveBeenCalledTimes(1);
      const updateArg = (
        userUpdateMock as jest.MockedFunction<
          (arg: {
            where: { id: string };
            data: { passwordHash: string };
          }) => Promise<unknown>
        >
      ).mock.calls[0]?.[0];
      if (!updateArg) {
        throw new Error('Expected user.update to be called.');
      }

      expect(
        await verifyPassword(
          updateArg.data.passwordHash,
          'InitialStrongPassword123!',
        ),
      ).toBe(true);
    });
  });

  describe('listLinkedOAuthAccounts', () => {
    it('returns linked OAuth providers and timestamps without exposing providerUserId', async () => {
      oAuthFindManyMock.mockResolvedValue([
        { provider: 'google', createdAt: mockDate },
        { provider: 'github', createdAt: mockDate },
      ]);

      const result = await usersService.listLinkedOAuthAccounts('user-uuid-1');

      expect(result).toEqual([
        { provider: 'google', connectedAt: mockDate },
        { provider: 'github', connectedAt: mockDate },
      ]);
    });
  });

  describe('deleteAccount', () => {
    it('deletes the user and ignores P2025 when already deleted', async () => {
      userDeleteMock.mockResolvedValueOnce({ id: 'user-uuid-1' });
      await expect(
        usersService.deleteAccount('user-uuid-1'),
      ).resolves.toBeUndefined();

      userDeleteMock.mockRejectedValueOnce(
        new Prisma.PrismaClientKnownRequestError('Record not found', {
          code: 'P2025',
          clientVersion: '7.9.1',
        }),
      );
      await expect(
        usersService.deleteAccount('user-uuid-1'),
      ).resolves.toBeUndefined();
    });
  });
});
