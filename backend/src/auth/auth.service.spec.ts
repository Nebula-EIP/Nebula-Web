import { BadRequestException, ConflictException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { verify } from 'argon2';
import { MailService } from '../mail/mail.service';
import { UsersService } from '../users/users.service';
import type {
  PasswordResetTokenRecord,
  PublicUser,
  UserWithPassword,
} from '../users/user.types';
import { AuthService, hashPasswordResetToken } from './auth.service';
import type { OAuthProfile } from './oauth.types';

describe('AuthService', () => {
  let authService: AuthService;
  let usersService: jest.Mocked<Partial<UsersService>>;
  let jwtService: jest.Mocked<Partial<JwtService>>;
  let mailService: jest.Mocked<Partial<MailService>>;
  let configService: jest.Mocked<Partial<ConfigService>>;

  const mockDate = new Date('2026-09-04T12:00:00Z');

  const mockPublicUser: PublicUser = {
    id: 'user-uuid-1',
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    bio: null,
    avatarUrl: null,
    hasPassword: true,
    createdAt: mockDate,
  };

  const mockUserWithPassword: UserWithPassword = {
    ...mockPublicUser,
    passwordHash: 'argon2-hashed-password',
  };

  beforeEach(async () => {
    usersService = {
      findByEmail: jest.fn(),
      findPublicById: jest.fn(),
      create: jest.fn(),
      findOAuthAccount: jest.fn(),
      linkOAuthAccount: jest.fn(),
      createWithOAuth: jest.fn(),
      listLinkedOAuthAccounts: jest.fn(),
      createPasswordResetToken: jest.fn(),
      findActivePasswordResetTokenByHash: jest.fn(),
      consumePasswordResetTokenAndUpdatePassword: jest.fn(),
    };

    jwtService = {
      signAsync: jest.fn().mockResolvedValue('signed-jwt-token'),
      verifyAsync: jest.fn(),
    };

    mailService = {
      sendPasswordResetEmail: jest.fn().mockResolvedValue(undefined),
    };

    configService = {
      getOrThrow: jest.fn().mockReturnValue('http://localhost:3000'),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: usersService },
        { provide: JwtService, useValue: jwtService },
        { provide: MailService, useValue: mailService },
        { provide: ConfigService, useValue: configService },
      ],
    }).compile();

    authService = module.get<AuthService>(AuthService);
  });

  describe('handleOAuthLogin', () => {
    const profile: OAuthProfile = {
      provider: 'google',
      providerUserId: 'google-sub-12345',
      email: 'ada@example.com',
      name: 'Ada Lovelace',
    };

    it('should log in existing OAuth user when account is already linked', async () => {
      (usersService.findOAuthAccount as jest.Mock).mockResolvedValue(
        mockPublicUser,
      );

      const result = await authService.handleOAuthLogin(profile);

      expect(usersService.findOAuthAccount).toHaveBeenCalledWith(
        'google',
        'google-sub-12345',
      );
      expect(usersService.findByEmail).not.toHaveBeenCalled();
      expect(usersService.createWithOAuth).not.toHaveBeenCalled();
      expect(jwtService.signAsync).toHaveBeenCalledWith({
        sub: mockPublicUser.id,
      });
      expect(result).toEqual({
        user: mockPublicUser,
        sessionToken: 'signed-jwt-token',
      });
    });

    it('should link OAuth account to existing user when matching email exists', async () => {
      (usersService.findOAuthAccount as jest.Mock).mockResolvedValue(null);
      (usersService.findByEmail as jest.Mock).mockResolvedValue(
        mockUserWithPassword,
      );
      (usersService.linkOAuthAccount as jest.Mock).mockResolvedValue(undefined);

      const result = await authService.handleOAuthLogin(profile);

      expect(usersService.findOAuthAccount).toHaveBeenCalledWith(
        'google',
        'google-sub-12345',
      );
      expect(usersService.findByEmail).toHaveBeenCalledWith('ada@example.com');
      expect(usersService.linkOAuthAccount).toHaveBeenCalledWith({
        userId: mockUserWithPassword.id,
        provider: 'google',
        providerUserId: 'google-sub-12345',
      });
      expect(usersService.createWithOAuth).not.toHaveBeenCalled();
      expect(result).toEqual({
        user: mockPublicUser,
        sessionToken: 'signed-jwt-token',
      });
    });

    it('should create a new user with OAuth account when user does not exist', async () => {
      (usersService.findOAuthAccount as jest.Mock).mockResolvedValue(null);
      (usersService.findByEmail as jest.Mock).mockResolvedValue(null);
      (usersService.createWithOAuth as jest.Mock).mockResolvedValue(
        mockPublicUser,
      );

      const result = await authService.handleOAuthLogin(profile);

      expect(usersService.findOAuthAccount).toHaveBeenCalledWith(
        'google',
        'google-sub-12345',
      );
      expect(usersService.findByEmail).toHaveBeenCalledWith('ada@example.com');
      expect(usersService.createWithOAuth).toHaveBeenCalledWith({
        name: 'Ada Lovelace',
        email: 'ada@example.com',
        provider: 'google',
        providerUserId: 'google-sub-12345',
      });
      expect(result).toEqual({
        user: mockPublicUser,
        sessionToken: 'signed-jwt-token',
      });
    });
  });

  describe('linkOAuthToUser', () => {
    const githubProfile: OAuthProfile = {
      provider: 'github',
      providerUserId: 'github-999',
      email: 'ada.epitech@example.edu',
      name: 'Ada Lovelace',
    };

    it('links a second OAuth provider with a different unused email to the current user', async () => {
      (usersService.findOAuthAccount as jest.Mock).mockResolvedValue(null);
      (usersService.listLinkedOAuthAccounts as jest.Mock).mockResolvedValue([
        { provider: 'google', connectedAt: mockDate },
      ]);
      (usersService.findByEmail as jest.Mock).mockResolvedValue(null);
      (usersService.linkOAuthAccount as jest.Mock).mockResolvedValue(undefined);

      await authService.linkOAuthToUser(mockPublicUser.id, githubProfile);

      expect(usersService.linkOAuthAccount).toHaveBeenCalledWith({
        userId: mockPublicUser.id,
        provider: 'github',
        providerUserId: 'github-999',
      });
    });

    it('is idempotent when the exact OAuth account is already linked to the current user', async () => {
      (usersService.findOAuthAccount as jest.Mock).mockResolvedValue(
        mockPublicUser,
      );

      await expect(
        authService.linkOAuthToUser(mockPublicUser.id, githubProfile),
      ).resolves.toBeUndefined();
      expect(usersService.linkOAuthAccount).not.toHaveBeenCalled();
    });

    it('rejects linking when the OAuth account or its email belongs to another Nebula user', async () => {
      const otherUser: PublicUser = {
        ...mockPublicUser,
        id: 'other-user-uuid',
        email: 'ada.epitech@example.edu',
      };

      (usersService.findOAuthAccount as jest.Mock).mockResolvedValueOnce(
        otherUser,
      );
      await expect(
        authService.linkOAuthToUser(mockPublicUser.id, githubProfile),
      ).rejects.toThrow(ConflictException);

      (usersService.findOAuthAccount as jest.Mock).mockResolvedValueOnce(null);
      (usersService.listLinkedOAuthAccounts as jest.Mock).mockResolvedValueOnce(
        [],
      );
      (usersService.findByEmail as jest.Mock).mockResolvedValueOnce({
        ...otherUser,
        passwordHash: 'argon2-hash',
      });

      await expect(
        authService.linkOAuthToUser(mockPublicUser.id, githubProfile),
      ).rejects.toThrow(ConflictException);
      expect(usersService.linkOAuthAccount).not.toHaveBeenCalled();
    });
  });

  describe('requestPasswordReset', () => {
    it('does nothing and does not throw when the email is not registered', async () => {
      (usersService.findByEmail as jest.Mock).mockResolvedValue(null);

      await expect(
        authService.requestPasswordReset({ email: 'unknown@example.com' }),
      ).resolves.toBeUndefined();

      expect(usersService.findByEmail).toHaveBeenCalledWith(
        'unknown@example.com',
      );
      expect(usersService.createPasswordResetToken).not.toHaveBeenCalled();
      expect(mailService.sendPasswordResetEmail).not.toHaveBeenCalled();
    });

    it('stores a SHA-256 token hash and sends only the raw token in the reset URL', async () => {
      (usersService.findByEmail as jest.Mock).mockResolvedValue(
        mockUserWithPassword,
      );
      (usersService.createPasswordResetToken as jest.Mock).mockResolvedValue(
        undefined,
      );

      await authService.requestPasswordReset({ email: '  Ada@Example.com ' });

      expect(usersService.findByEmail).toHaveBeenCalledWith('ada@example.com');
      expect(usersService.createPasswordResetToken).toHaveBeenCalledTimes(1);
      expect(mailService.sendPasswordResetEmail).toHaveBeenCalledTimes(1);

      const createTokenCalls = (
        usersService.createPasswordResetToken as jest.MockedFunction<
          UsersService['createPasswordResetToken']
        >
      ).mock.calls;
      const sendEmailCalls = (
        mailService.sendPasswordResetEmail as jest.MockedFunction<
          MailService['sendPasswordResetEmail']
        >
      ).mock.calls;

      const storedCall = createTokenCalls[0]?.[0];
      const emailCall = sendEmailCalls[0]?.[0];
      if (!storedCall || !emailCall) {
        throw new Error('Expected password reset token and email calls.');
      }

      const parsedUrl = new URL(emailCall.resetUrl);
      const rawToken = parsedUrl.searchParams.get('token');
      if (!rawToken) {
        throw new Error('Expected raw token query parameter in reset URL.');
      }

      expect(rawToken).toMatch(/^[0-9a-f]{64}$/);
      expect(parsedUrl.origin).toBe('http://localhost:3000');
      expect(parsedUrl.pathname).toBe('/reset-password');
      expect(storedCall.userId).toBe(mockUserWithPassword.id);
      expect(storedCall.tokenHash).not.toBe(rawToken);
      expect(storedCall.tokenHash).toBe(hashPasswordResetToken(rawToken));
      expect(storedCall.expiresAt.getTime()).toBeGreaterThan(Date.now());
      expect(emailCall.to).toBe('ada@example.com');
      expect(emailCall.name).toBe('Ada Lovelace');
      expect(emailCall.expiresInMinutes).toBe(60);
    });
  });

  describe('resetPassword', () => {
    const rawToken =
      'a3f1c9e2b4d678901234567890abcdefa3f1c9e2b4d678901234567890abcdef';
    const activeTokenRecord: PasswordResetTokenRecord = {
      id: 'token-uuid-1',
      userId: mockPublicUser.id,
      tokenHash: hashPasswordResetToken(rawToken),
      expiresAt: new Date(Date.now() + 3_600_000),
      usedAt: null,
    };

    it('hashes the new password with Argon2id and consumes the reset token', async () => {
      (
        usersService.findActivePasswordResetTokenByHash as jest.Mock
      ).mockResolvedValue(activeTokenRecord);
      (
        usersService.consumePasswordResetTokenAndUpdatePassword as jest.Mock
      ).mockResolvedValue(true);

      await authService.resetPassword({
        token: rawToken,
        password: 'NewStrongPassword123!',
      });

      expect(
        usersService.findActivePasswordResetTokenByHash,
      ).toHaveBeenCalledWith(activeTokenRecord.tokenHash, expect.any(Date));

      const consumeCalls = (
        usersService.consumePasswordResetTokenAndUpdatePassword as jest.MockedFunction<
          UsersService['consumePasswordResetTokenAndUpdatePassword']
        >
      ).mock.calls;
      const consumeCall = consumeCalls[0]?.[0];
      if (!consumeCall) {
        throw new Error('Expected token consumption call.');
      }

      expect(consumeCall.tokenId).toBe(activeTokenRecord.id);
      expect(consumeCall.userId).toBe(mockPublicUser.id);
      expect(
        await verify(consumeCall.passwordHash, 'NewStrongPassword123!'),
      ).toBe(true);
    });

    it('rejects unknown, expired, or already-used tokens with BadRequestException', async () => {
      (
        usersService.findActivePasswordResetTokenByHash as jest.Mock
      ).mockResolvedValue(null);

      await expect(
        authService.resetPassword({
          token: 'invalid-or-expired-token',
          password: 'NewStrongPassword123!',
        }),
      ).rejects.toThrow(BadRequestException);

      expect(
        usersService.consumePasswordResetTokenAndUpdatePassword,
      ).not.toHaveBeenCalled();
    });

    it('rejects blank tokens and concurrent token consumption races', async () => {
      await expect(
        authService.resetPassword({
          token: '   ',
          password: 'NewStrongPassword123!',
        }),
      ).rejects.toThrow(BadRequestException);

      (
        usersService.findActivePasswordResetTokenByHash as jest.Mock
      ).mockResolvedValue(activeTokenRecord);
      (
        usersService.consumePasswordResetTokenAndUpdatePassword as jest.Mock
      ).mockResolvedValue(false);

      await expect(
        authService.resetPassword({
          token: rawToken,
          password: 'NewStrongPassword123!',
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });
});
