import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class ResetPasswordDto {
  @ApiProperty({
    description:
      'Single-use password reset token from the recovery email link.',
    minLength: 1,
    maxLength: 256,
    example: 'a3f1c9e2b4d678901234567890abcdefa3f1c9e2b4d678901234567890abcdef',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(256)
  token!: string;

  @ApiProperty({
    description: 'New account password (minimum 12 characters).',
    format: 'password',
    minLength: 12,
    maxLength: 128,
    example: 'NewStrongPassword123!',
  })
  @IsString()
  @MinLength(12)
  @MaxLength(128)
  password!: string;
}
