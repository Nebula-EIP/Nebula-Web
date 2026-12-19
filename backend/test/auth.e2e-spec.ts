import { HttpStatus, INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { App } from 'supertest/types';
import { configureApplication } from '../src/app.config';
import { AppModule } from '../src/app.module';
import { SESSION_COOKIE_NAME } from '../src/auth/auth.constants';
import { PrismaService } from '../src/database/prisma.service';

describe('AuthController (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  const testEmail = `ci-${randomUUID()}@e2e.nebula.test`;
  const testPassword = 'StrongTestPassword123!';

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    configureApplication(app);
    await app.init();

    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    if (prisma) {
      await prisma.user.deleteMany({
        where: { email: testEmail },
      });
    }
    if (app) {
      await app.close();
    }
  });

  it('signs up, authenticates via session cookie, signs out, and signs back in', async () => {
    const agent = request.agent(app.getHttpServer());

    const signUpResponse = await agent
      .post('/auth/sign-up')
      .send({
        name: 'Nebula CI User',
        email: testEmail,
        password: testPassword,
      })
      .expect(HttpStatus.CREATED);

    expect(signUpResponse.body).toMatchObject({
      name: 'Nebula CI User',
      email: testEmail,
    });
    expect(signUpResponse.body).not.toHaveProperty('passwordHash');
    const rawCookies: unknown = signUpResponse.headers['set-cookie'];
    const cookies = Array.isArray(rawCookies)
      ? rawCookies.filter((value): value is string => typeof value === 'string')
      : [];

    expect(
      cookies.some((cookie) => cookie.startsWith(`${SESSION_COOKIE_NAME}=`)),
    ).toBe(true);

    const meResponse = await agent.get('/auth/me').expect(HttpStatus.OK);
    expect(meResponse.body).toMatchObject({
      name: 'Nebula CI User',
      email: testEmail,
    });

    await agent
      .post('/auth/sign-up')
      .send({
        name: 'Nebula CI User',
        email: testEmail,
        password: testPassword,
      })
      .expect(HttpStatus.CONFLICT);

    await agent.post('/auth/sign-out').expect(HttpStatus.NO_CONTENT);
    await agent.get('/auth/me').expect(HttpStatus.UNAUTHORIZED);

    await agent
      .post('/auth/sign-in')
      .send({
        email: testEmail,
        password: testPassword,
      })
      .expect(HttpStatus.OK);

    await agent.get('/auth/me').expect(HttpStatus.OK);
  });
});
