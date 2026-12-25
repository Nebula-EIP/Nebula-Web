import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, MaxLength } from 'class-validator';

export class ForgotPasswordDto {
  @ApiProperty({
    description: 'Email address associated with the account.',
    format: 'email',
    maxLength: 254,
    example: 'ada@nebula-app.com',
  })
  @IsEmail()
  @MaxLength(254)
  email!: string;
}
