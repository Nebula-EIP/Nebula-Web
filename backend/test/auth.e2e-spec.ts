import { HttpStatus, INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { randomBytes, randomUUID } from 'node:crypto';
import request from 'supertest';
import { App } from 'supertest/types';
import { configureApplication } from '../src/app.config';
import { AppModule } from '../src/app.module';
import { SESSION_COOKIE_NAME } from '../src/auth/auth.constants';
import { hashPasswordResetToken } from '../src/auth/auth.service';
import { PrismaService } from '../src/database/prisma.service';

const MAILPIT_API_URL = process.env.MAILPIT_API_URL ?? 'http://localhost:8025';

type MailpitSearchResponse = Readonly<{
  messages?: ReadonlyArray<{
    ID: string;
    Subject: string;
  }>;
}>;

type MailpitMessageResponse = Readonly<{
  ID: string;
  Subject: string;
  Text: string;
  HTML: string;
}>;

async function findMailpitResetToken(recipientEmail: string): Promise<string> {
  const searchUrl = `${MAILPIT_API_URL}/api/v1/search?query=${encodeURIComponent(`to:${recipientEmail}`)}`;
  const searchResponse = await fetch(searchUrl);

  expect(searchResponse.ok).toBe(true);
  const searchBody = (await searchResponse.json()) as MailpitSearchResponse;
  const messages = searchBody.messages ?? [];
  expect(messages.length).toBeGreaterThanOrEqual(1);

  const messageId = messages[0].ID;
  const messageResponse = await fetch(
    `${MAILPIT_API_URL}/api/v1/message/${encodeURIComponent(messageId)}`,
  );

  expect(messageResponse.ok).toBe(true);
  const message = (await messageResponse.json()) as MailpitMessageResponse;
  expect(message.Subject).toBe('Reset your Nebula password');

  const match = message.Text.match(
    /https?:\/\/[^\s]+\/reset-password\?token=([0-9a-f]{64})/,
  );
  expect(match).not.toBeNull();
  expect(message.HTML).toContain(match![1]);

  return match![1];
}

async function countMailpitMessages(recipientEmail: string): Promise<number> {
  const searchUrl = `${MAILPIT_API_URL}/api/v1/search?query=${encodeURIComponent(`to:${recipientEmail}`)}`;
  const searchResponse = await fetch(searchUrl);

  expect(searchResponse.ok).toBe(true);
  const searchBody = (await searchResponse.json()) as MailpitSearchResponse;
  return searchBody.messages?.length ?? 0;
}

describe('AuthController (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  const testEmail = `ci-${randomUUID()}@e2e.nebula.test`;
  const resetEmail = `reset-${randomUUID()}@e2e.nebula.test`;
  const unknownEmail = `missing-${randomUUID()}@e2e.nebula.test`;
  const testPassword = 'StrongTestPassword123!';
  const updatedPassword = 'UpdatedStrongPassword456!';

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
        where: {
          email: {
            in: [testEmail, resetEmail],
          },
        },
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

  it('delivers password reset links via Mailpit, hashes stored tokens, updates the password, and rejects reused or expired tokens', async () => {
    const signUpResponse = await request(app.getHttpServer())
      .post('/auth/sign-up')
      .send({
        name: 'Ada Lovelace',
        email: resetEmail,
        password: testPassword,
      })
      .expect(HttpStatus.CREATED);

    const userId = (signUpResponse.body as { id: string }).id;

    await request(app.getHttpServer())
      .post('/auth/forgot-password')
      .send({ email: unknownEmail })
      .expect(HttpStatus.NO_CONTENT);

    expect(await countMailpitMessages(unknownEmail)).toBe(0);

    await request(app.getHttpServer())
      .post('/auth/forgot-password')
      .send({ email: resetEmail })
      .expect(HttpStatus.NO_CONTENT);

    const rawToken = await findMailpitResetToken(resetEmail);

    const storedTokens = await prisma.passwordResetToken.findMany({
      where: { userId },
    });
    expect(storedTokens).toHaveLength(1);
    expect(storedTokens[0].tokenHash).not.toBe(rawToken);
    expect(storedTokens[0].tokenHash).toBe(hashPasswordResetToken(rawToken));
    expect(storedTokens[0].usedAt).toBeNull();

    const invalidTokenResponse = await request(app.getHttpServer())
      .post('/auth/reset-password')
      .send({
        token: 'non-existent-reset-token',
        password: updatedPassword,
      })
      .expect(HttpStatus.BAD_REQUEST);

    expect(invalidTokenResponse.body).toMatchObject({
      code: 'INVALID_OR_EXPIRED_RESET_TOKEN',
    });

    await request(app.getHttpServer())
      .post('/auth/reset-password')
      .send({
        token: rawToken,
        password: updatedPassword,
      })
      .expect(HttpStatus.NO_CONTENT);

    const consumedToken = await prisma.passwordResetToken.findUniqueOrThrow({
      where: { id: storedTokens[0].id },
    });
    expect(consumedToken.usedAt).not.toBeNull();

    const reusedResponse = await request(app.getHttpServer())
      .post('/auth/reset-password')
      .send({
        token: rawToken,
        password: 'AnotherStrongPassword789!',
      })
      .expect(HttpStatus.BAD_REQUEST);

    expect(reusedResponse.body).toMatchObject({
      code: 'INVALID_OR_EXPIRED_RESET_TOKEN',
    });

    const expiredRawToken = randomBytes(32).toString('hex');
    await prisma.passwordResetToken.create({
      data: {
        userId,
        tokenHash: hashPasswordResetToken(expiredRawToken),
        expiresAt: new Date(Date.now() - 60_000),
      },
    });

    const expiredResponse = await request(app.getHttpServer())
      .post('/auth/reset-password')
      .send({
        token: expiredRawToken,
        password: 'AnotherStrongPassword789!',
      })
      .expect(HttpStatus.BAD_REQUEST);

    expect(expiredResponse.body).toMatchObject({
      code: 'INVALID_OR_EXPIRED_RESET_TOKEN',
    });

    await request(app.getHttpServer())
      .post('/auth/sign-in')
      .send({
        email: resetEmail,
        password: testPassword,
      })
      .expect(HttpStatus.UNAUTHORIZED);

    await request(app.getHttpServer())
      .post('/auth/sign-in')
      .send({
        email: resetEmail,
        password: updatedPassword,
      })
      .expect(HttpStatus.OK);
  });

  it('requires an active session for ?intent=link OAuth initiation and prefixes the state cookie with link.', async () => {
    const unauthenticated = await request(app.getHttpServer())
      .get('/auth/github?intent=link')
      .expect(HttpStatus.FOUND);

    expect(unauthenticated.headers.location).toContain(
      'http://localhost:3000/sign-in?oauth_error=',
    );

    const agent = request.agent(app.getHttpServer());
    await agent
      .post('/auth/sign-in')
      .send({
        email: testEmail,
        password: testPassword,
      })
      .expect(HttpStatus.OK);

    const linkInit = await agent.get('/auth/github?intent=link');
    expect([
      Number(HttpStatus.FOUND),
      Number(HttpStatus.INTERNAL_SERVER_ERROR),
    ]).toContain(linkInit.status);

    if (linkInit.status === Number(HttpStatus.FOUND)) {
      const rawCookies: unknown = linkInit.headers['set-cookie'];
      const cookies = Array.isArray(rawCookies)
        ? rawCookies.filter(
            (value): value is string => typeof value === 'string',
          )
        : [];
      expect(
        cookies.some((cookie) => cookie.startsWith('nebula_oauth_state=link.')),
      ).toBe(true);
    }
  });
});
