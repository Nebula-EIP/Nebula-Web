import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { SESSION_COOKIE_NAME } from './auth/auth.constants';

export const SWAGGER_DOCS_PATH = 'api/docs';
export const SWAGGER_JSON_PATH = 'api/docs-json';

export function configureSwagger(app: INestApplication): void {
  const config = new DocumentBuilder()
    .setTitle('Nebula Web API')
    .setDescription(
      'REST API for the Nebula public website, plugin marketplace, community forum, and desktop application.',
    )
    .setVersion('0.1.0')
    .addCookieAuth(
      SESSION_COOKIE_NAME,
      {
        type: 'apiKey',
        in: 'cookie',
        name: SESSION_COOKIE_NAME,
        description:
          'HTTP-only JWT session cookie issued on sign-in, sign-up, or OAuth callback.',
      },
      SESSION_COOKIE_NAME,
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup(SWAGGER_DOCS_PATH, app, document, {
    jsonDocumentUrl: SWAGGER_JSON_PATH,
  });
}
