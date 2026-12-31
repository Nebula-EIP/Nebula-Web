import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength, ValidateIf } from 'class-validator';

export class UpdatePasswordDto {
  @ApiPropertyOptional({
    description:
      'Current account password. Required when a password is already set; omit when setting an initial password on an OAuth-only account.',
    format: 'password',
    minLength: 1,
    maxLength: 128,
    example: 'CurrentStrongPassword123!',
  })
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @MinLength(1)
  @MaxLength(128)
  currentPassword?: string;

  @ApiProperty({
    description: 'New account password (minimum 12 characters).',
    format: 'password',
    minLength: 12,
    maxLength: 128,
    example: 'NewStrongPassword456!',
  })
  @IsString()
  @MinLength(12)
  @MaxLength(128)
  newPassword!: string;
}
