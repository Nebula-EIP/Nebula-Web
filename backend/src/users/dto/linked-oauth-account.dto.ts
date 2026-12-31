import { ApiProperty } from '@nestjs/swagger';
import type { OAuthProvider } from '../../auth/oauth.types';
import type { LinkedOAuthAccount } from '../user.types';

export class LinkedOAuthAccountDto implements LinkedOAuthAccount {
  @ApiProperty({
    description: 'Connected OAuth2 identity provider.',
    enum: ['google', 'github'],
    example: 'github',
  })
  provider!: OAuthProvider;

  @ApiProperty({
    description: 'Timestamp when the OAuth provider was linked to the account.',
    type: String,
    format: 'date-time',
    example: '2026-12-31T12:00:00.000Z',
  })
  connectedAt!: Date;
}
