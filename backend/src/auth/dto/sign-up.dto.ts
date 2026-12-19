import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

export class SignUpDto {
  @ApiProperty({
    description: 'Display name shown across Nebula.',
    minLength: 2,
    maxLength: 50,
    example: 'Ada Lovelace',
  })
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  name!: string;

  @ApiProperty({
    description: 'Account email address.',
    format: 'email',
    maxLength: 254,
    example: 'ada@nebula-app.com',
  })
  @IsEmail()
  @MaxLength(254)
  email!: string;

  @ApiProperty({
    description: 'Account password (minimum 12 characters).',
    format: 'password',
    minLength: 12,
    maxLength: 128,
    example: 'StrongPassword123!',
  })
  @IsString()
  @MinLength(12)
  @MaxLength(128)
  password!: string;
}
