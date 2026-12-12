import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { OAuthService } from './oauth.service';

describe('OAuthService', () => {
  let service: OAuthService;
  let configService: jest.Mocked<Partial<ConfigService>>;

  beforeEach(async () => {
    configService = {
      get: jest.fn((key: string) => {
        const values: Record<string, unknown> = {
          GOOGLE_CLIENT_ID: 'test-google-client-id',
          GOOGLE_CLIENT_SECRET: 'test-google-secret',
          GITHUB_CLIENT_ID: 'test-github-client-id',
          GITHUB_CLIENT_SECRET: 'test-github-secret',
          PORT: 3001,
          BACKEND_URL: 'http://localhost:3001',
        };
        return values[key];
      }) as ConfigService['get'],
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OAuthService,
        { provide: ConfigService, useValue: configService },
      ],
    }).compile();

    service = module.get<OAuthService>(OAuthService);
  });

  describe('getAuthorizationUrl', () => {
    it('should generate a valid Google authorization URL', () => {
      const url = service.getAuthorizationUrl('google', 'test-state-123');

      expect(url).toContain('https://accounts.google.com/o/oauth2/v2/auth');
      expect(url).toContain('client_id=test-google-client-id');
      expect(url).toContain(
        `redirect_uri=${encodeURIComponent('http://localhost:3001/auth/google/callback')}`,
      );
      expect(url).toContain('state=test-state-123');
      expect(url).toContain('response_type=code');
      expect(url).toContain('prompt=select_account');
    });

    it('should generate a valid GitHub authorization URL', () => {
      const url = service.getAuthorizationUrl('github', 'test-state-456');

      expect(url).toContain('https://github.com/login/oauth/authorize');
      expect(url).toContain('client_id=test-github-client-id');
      expect(url).toContain(
        `redirect_uri=${encodeURIComponent('http://localhost:3001/auth/github/callback')}`,
      );
      expect(url).toContain('state=test-state-456');
    });

    it('should throw an error when Google client ID is missing', () => {
      (configService.get as jest.Mock).mockReturnValue(undefined);

      expect(() => service.getAuthorizationUrl('google', 'test-state')).toThrow(
        'Google OAuth is not configured.',
      );
    });

    it('should throw an error when GitHub client ID is missing', () => {
      (configService.get as jest.Mock).mockReturnValue(undefined);

      expect(() => service.getAuthorizationUrl('github', 'test-state')).toThrow(
        'GitHub OAuth is not configured.',
      );
    });
  });
});
