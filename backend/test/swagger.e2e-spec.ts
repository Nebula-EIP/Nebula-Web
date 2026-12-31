import { HttpStatus, INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { configureApplication } from '../src/app.config';
import { AppModule } from '../src/app.module';
import { SESSION_COOKIE_NAME } from '../src/auth/auth.constants';

type OpenApiDocument = {
  openapi: string;
  info: {
    title: string;
    version: string;
  };
  paths: Record<string, Record<string, unknown>>;
  components?: {
    securitySchemes?: Record<
      string,
      { type?: string; in?: string; name?: string }
    >;
    schemas?: Record<string, { properties?: Record<string, unknown> }>;
  };
};

describe('Swagger / OpenAPI (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    configureApplication(app);
    await app.init();
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  it('serves Swagger UI at /api/docs', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/docs')
      .expect(HttpStatus.OK);

    expect(response.headers['content-type']).toContain('text/html');
    expect(response.text).toContain('Swagger UI');
  });

  it('serves a complete OpenAPI 3 specification at /api/docs-json without leaking sensitive fields', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/docs-json')
      .expect(HttpStatus.OK);

    const spec = response.body as OpenApiDocument;

    expect(spec.openapi).toMatch(/^3\./);
    expect(spec.info.title).toBe('Nebula Web API');

    expect(spec.paths['/health']).toHaveProperty('get');
    expect(spec.paths['/auth/sign-up']).toHaveProperty('post');
    expect(spec.paths['/auth/sign-in']).toHaveProperty('post');
    expect(spec.paths['/auth/sign-out']).toHaveProperty('post');
    expect(spec.paths['/auth/forgot-password']).toHaveProperty('post');
    expect(spec.paths['/auth/reset-password']).toHaveProperty('post');
    expect(spec.paths['/auth/me']).toHaveProperty('get');
    expect(spec.paths['/auth/google']).toHaveProperty('get');
    expect(spec.paths['/auth/google/callback']).toHaveProperty('get');
    expect(spec.paths['/auth/github']).toHaveProperty('get');
    expect(spec.paths['/auth/github/callback']).toHaveProperty('get');
    expect(spec.paths['/users/me']).toHaveProperty('patch');
    expect(spec.paths['/users/me']).toHaveProperty('delete');
    expect(spec.paths['/users/me/password']).toHaveProperty('patch');
    expect(spec.paths['/users/me/oauth']).toHaveProperty('get');

    expect(
      spec.components?.securitySchemes?.[SESSION_COOKIE_NAME],
    ).toMatchObject({
      type: 'apiKey',
      in: 'cookie',
      name: SESSION_COOKIE_NAME,
    });

    const schemas = spec.components?.schemas ?? {};
    expect(schemas).toHaveProperty('HealthResponseDto');
    expect(schemas).toHaveProperty('PublicUserDto');
    expect(schemas).toHaveProperty('SignUpDto');
    expect(schemas).toHaveProperty('SignInDto');
    expect(schemas).toHaveProperty('ForgotPasswordDto');
    expect(schemas).toHaveProperty('ResetPasswordDto');
    expect(schemas).toHaveProperty('UpdateProfileDto');
    expect(schemas).toHaveProperty('UpdatePasswordDto');
    expect(schemas).toHaveProperty('LinkedOAuthAccountDto');

    for (const schema of Object.values(schemas)) {
      expect(schema.properties ?? {}).not.toHaveProperty('passwordHash');
      expect(schema.properties ?? {}).not.toHaveProperty('tokenHash');
      expect(schema.properties ?? {}).not.toHaveProperty('providerUserId');
    }
  });

  it('does not expose Swagger UI when NODE_ENV is production', async () => {
    const prodModule: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(ConfigService)
      .useValue({
        get: (key: string) =>
          key === 'NODE_ENV' ? 'production' : process.env[key],
        getOrThrow: (key: string) =>
          key === 'FRONTEND_URL'
            ? 'http://localhost:3000'
            : (process.env[key] ?? 'http://localhost:3000'),
      })
      .compile();

    const prodApp = prodModule.createNestApplication<INestApplication<App>>();
    configureApplication(prodApp);
    await prodApp.init();

    try {
      await request(prodApp.getHttpServer())
        .get('/api/docs')
        .expect(HttpStatus.NOT_FOUND);
      await request(prodApp.getHttpServer())
        .get('/api/docs-json')
        .expect(HttpStatus.NOT_FOUND);
    } finally {
      await prodApp.close();
    }
  });
});
