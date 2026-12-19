import { ApiProperty } from '@nestjs/swagger';
import type { PublicUser } from '../user.types';

export class PublicUserDto implements PublicUser {
  @ApiProperty({
    description: 'Unique user identifier.',
    format: 'uuid',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  id!: string;

  @ApiProperty({
    description: 'Public display name.',
    minLength: 2,
    maxLength: 50,
    example: 'Ada Lovelace',
  })
  name!: string;

  @ApiProperty({
    description: 'Account email address.',
    format: 'email',
    maxLength: 254,
    example: 'ada@nebula-app.com',
  })
  email!: string;

  @ApiProperty({
    description: 'Account creation timestamp.',
    type: String,
    format: 'date-time',
    example: '2026-12-19T12:00:00.000Z',
  })
  createdAt!: Date;
}
