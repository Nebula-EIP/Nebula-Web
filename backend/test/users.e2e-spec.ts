import { HttpStatus, INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { App } from 'supertest/types';
import { configureApplication } from '../src/app.config';
import { AppModule } from '../src/app.module';
import { SESSION_COOKIE_NAME } from '../src/auth/auth.constants';
import type { SessionPayload } from '../src/auth/auth.types';
import { PrismaService } from '../src/database/prisma.service';

describe('UsersController (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let jwtService: JwtService;

  const credentialEmail = `cred-${randomUUID()}@e2e.nebula.test`;
  const oauthEmail = `oauth-${randomUUID()}@e2e.nebula.test`;
  const initialPassword = 'StrongTestPassword123!';
  const updatedPassword = 'UpdatedStrongPassword456!';

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    configureApplication(app);
    await app.init();

    prisma = app.get(PrismaService);
    jwtService = app.get(JwtService);
  });

  afterAll(async () => {
    if (prisma) {
      await prisma.user.deleteMany({
        where: {
          email: {
            in: [credentialEmail, oauthEmail],
          },
        },
      });
    }
    if (app) {
      await app.close();
    }
  });

  it('rejects unauthenticated requests across all /users/me endpoints with 401 Unauthorized', async () => {
    const server = app.getHttpServer();

    await request(server)
      .patch('/users/me')
      .send({ name: 'Ada' })
      .expect(HttpStatus.UNAUTHORIZED);

    await request(server)
      .patch('/users/me/password')
      .send({ newPassword: updatedPassword })
      .expect(HttpStatus.UNAUTHORIZED);

    await request(server)
      .get('/users/me/oauth')
      .expect(HttpStatus.UNAUTHORIZED);

    await request(server).delete('/users/me').expect(HttpStatus.UNAUTHORIZED);
  });

  it('manages profile fields, password updates, OAuth inspection, and account deletion for credential accounts', async () => {
    const agent = request.agent(app.getHttpServer());

    const signUpResponse = await agent
      .post('/auth/sign-up')
      .send({
        name: 'Ada Lovelace',
        email: credentialEmail,
        password: initialPassword,
      })
      .expect(HttpStatus.CREATED);

    expect(signUpResponse.body).toMatchObject({
      name: 'Ada Lovelace',
      email: credentialEmail,
      bio: null,
      avatarUrl: null,
      hasPassword: true,
    });

    await agent
      .patch('/users/me')
      .send({ avatarUrl: 'javascript:alert(1)' })
      .expect(HttpStatus.BAD_REQUEST);

    await agent
      .patch('/users/me')
      .send({ name: '   ' })
      .expect(HttpStatus.BAD_REQUEST);

    const updatedProfile = await agent
      .patch('/users/me')
      .send({
        name: '  Ada Byron  ',
        bio: '  Modular C++23 nodal creator.  ',
        avatarUrl: 'https://avatars.githubusercontent.com/u/146719174',
      })
      .expect(HttpStatus.OK);

    expect(updatedProfile.body).toMatchObject({
      name: 'Ada Byron',
      email: credentialEmail,
      bio: 'Modular C++23 nodal creator.',
      avatarUrl: 'https://avatars.githubusercontent.com/u/146719174',
      hasPassword: true,
    });
    expect(updatedProfile.body).not.toHaveProperty('passwordHash');

    const clearedProfile = await agent
      .patch('/users/me')
      .send({
        bio: '   ',
        avatarUrl: null,
      })
      .expect(HttpStatus.OK);

    expect(clearedProfile.body).toMatchObject({
      name: 'Ada Byron',
      bio: null,
      avatarUrl: null,
    });

    const oauthList = await agent.get('/users/me/oauth').expect(HttpStatus.OK);
    expect(oauthList.body).toEqual([]);

    const missingCurrent = await agent
      .patch('/users/me/password')
      .send({ newPassword: updatedPassword })
      .expect(HttpStatus.BAD_REQUEST);
    expect(missingCurrent.body).toMatchObject({
      code: 'CURRENT_PASSWORD_REQUIRED',
    });

    const wrongCurrent = await agent
      .patch('/users/me/password')
      .send({
        currentPassword: 'WrongPassword123!',
        newPassword: updatedPassword,
      })
      .expect(HttpStatus.BAD_REQUEST);
    expect(wrongCurrent.body).toMatchObject({
      code: 'INVALID_CURRENT_PASSWORD',
    });

    await agent
      .patch('/users/me/password')
      .send({
        currentPassword: initialPassword,
        newPassword: updatedPassword,
      })
      .expect(HttpStatus.NO_CONTENT);

    await request(app.getHttpServer())
      .post('/auth/sign-in')
      .send({ email: credentialEmail, password: initialPassword })
      .expect(HttpStatus.UNAUTHORIZED);

    await request(app.getHttpServer())
      .post('/auth/sign-in')
      .send({ email: credentialEmail, password: updatedPassword })
      .expect(HttpStatus.OK);

    const deleteResponse = await agent
      .delete('/users/me')
      .expect(HttpStatus.NO_CONTENT);

    const rawCookies: unknown = deleteResponse.headers['set-cookie'];
    const cookies = Array.isArray(rawCookies)
      ? rawCookies.filter((value): value is string => typeof value === 'string')
      : [];
    expect(
      cookies.some((cookie) => cookie.startsWith(`${SESSION_COOKIE_NAME}=;`)),
    ).toBe(true);

    await agent.get('/auth/me').expect(HttpStatus.UNAUTHORIZED);
  });

  it('supports OAuth-only and linked accounts for OAuth listing, initial password creation, and cascading deletion', async () => {
    const oauthUser = await prisma.user.create({
      data: {
        name: 'Grace Hopper',
        email: oauthEmail,
        passwordHash: null,
        oauthAccounts: {
          create: [
            {
              provider: 'google',
              providerUserId: `google-${randomUUID()}`,
            },
            {
              provider: 'github',
              providerUserId: `github-${randomUUID()}`,
            },
          ],
        },
      },
    });

    const sessionToken = await jwtService.signAsync<SessionPayload>({
      sub: oauthUser.id,
    });
    const cookieHeader = `${SESSION_COOKIE_NAME}=${sessionToken}`;
    const server = app.getHttpServer();

    const meBefore = await request(server)
      .get('/auth/me')
      .set('Cookie', cookieHeader)
      .expect(HttpStatus.OK);

    expect(meBefore.body).toMatchObject({
      id: oauthUser.id,
      email: oauthEmail,
      hasPassword: false,
    });

    const oauthList = await request(server)
      .get('/users/me/oauth')
      .set('Cookie', cookieHeader)
      .expect(HttpStatus.OK);

    const providers = (
      oauthList.body as ReadonlyArray<{
        provider: string;
        connectedAt: string;
      }>
    ).map((entry) => entry.provider);
    expect(providers).toEqual(['google', 'github']);
    for (const entry of oauthList.body as ReadonlyArray<
      Record<string, unknown>
    >) {
      expect(entry).not.toHaveProperty('providerUserId');
      expect(typeof entry.connectedAt).toBe('string');
    }

    await request(server)
      .patch('/users/me/password')
      .set('Cookie', cookieHeader)
      .send({ newPassword: initialPassword })
      .expect(HttpStatus.NO_CONTENT);

    const meAfter = await request(server)
      .get('/auth/me')
      .set('Cookie', cookieHeader)
      .expect(HttpStatus.OK);

    expect(meAfter.body).toMatchObject({
      id: oauthUser.id,
      hasPassword: true,
    });

    await request(server)
      .post('/auth/sign-in')
      .send({ email: oauthEmail, password: initialPassword })
      .expect(HttpStatus.OK);

    await request(server)
      .patch('/users/me/password')
      .set('Cookie', cookieHeader)
      .send({ newPassword: updatedPassword })
      .expect(HttpStatus.BAD_REQUEST);

    await request(server)
      .delete('/users/me')
      .set('Cookie', cookieHeader)
      .expect(HttpStatus.NO_CONTENT);

    const remainingOAuth = await prisma.oAuthAccount.count({
      where: { userId: oauthUser.id },
    });
    expect(remainingOAuth).toBe(0);
  });
});
