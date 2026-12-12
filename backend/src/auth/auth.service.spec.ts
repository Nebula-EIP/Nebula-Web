import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from '../users/users.service';
import type { PublicUser, UserWithPassword } from '../users/user.types';
import { AuthService } from './auth.service';
import type { OAuthProfile } from './oauth.types';

describe('AuthService', () => {
  let authService: AuthService;
  let usersService: jest.Mocked<Partial<UsersService>>;
  let jwtService: jest.Mocked<Partial<JwtService>>;

  const mockDate = new Date('2026-09-04T12:00:00Z');

  const mockPublicUser: PublicUser = {
    id: 'user-uuid-1',
    name: 'Ada Lovelace',
    email: 'ada@example.com',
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
    };

    jwtService = {
      signAsync: jest.fn().mockResolvedValue('signed-jwt-token'),
      verifyAsync: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: usersService },
        { provide: JwtService, useValue: jwtService },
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
});
