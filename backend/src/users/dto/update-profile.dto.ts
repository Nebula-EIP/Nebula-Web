import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator';

function trimOptionalNullableString(value: unknown): unknown {
  if (typeof value !== 'string') {
    return value;
  }

  const trimmed = value.trim();
  return trimmed.length === 0 ? null : trimmed;
}

export class UpdateProfileDto {
  @ApiPropertyOptional({
    description: 'Updated display name (2 to 50 characters).',
    minLength: 2,
    maxLength: 50,
    example: 'Ada Lovelace',
  })
  @ValidateIf((_, value) => value !== undefined)
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  name?: string;

  @ApiPropertyOptional({
    description:
      'Updated creator biography (up to 500 characters). Pass null or empty string to clear.',
    type: String,
    nullable: true,
    maxLength: 500,
    example: 'C++23 developer building modular nodal plugins.',
  })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    trimOptionalNullableString(value),
  )
  @IsString()
  @MaxLength(500)
  bio?: string | null;

  @ApiPropertyOptional({
    description:
      'Updated HTTP/HTTPS avatar URL (up to 2048 characters). Pass null or empty string to clear.',
    type: String,
    nullable: true,
    format: 'uri',
    maxLength: 2048,
    example: 'https://avatars.githubusercontent.com/u/146719174',
  })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    trimOptionalNullableString(value),
  )
  @IsString()
  @MaxLength(2048)
  @IsUrl({
    protocols: ['http', 'https'],
    require_protocol: true,
  })
  avatarUrl?: string | null;
}
