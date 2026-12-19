import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

export class SignInDto {
  @ApiProperty({
    description: 'Registered account email address.',
    format: 'email',
    maxLength: 254,
    example: 'ada@nebula-app.com',
  })
  @IsEmail()
  @MaxLength(254)
  email!: string;

  @ApiProperty({
    description: 'Account password.',
    format: 'password',
    minLength: 1,
    maxLength: 128,
    example: 'StrongPassword123!',
  })
  @IsString()
  @MinLength(1)
  @MaxLength(128)
  password!: string;
}
