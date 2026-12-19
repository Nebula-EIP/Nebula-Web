import { ApiProperty } from '@nestjs/swagger';
import type { HealthResponse } from '../health.service';

export class HealthResponseDto implements HealthResponse {
  @ApiProperty({
    description: 'Service health indicator.',
    enum: ['ok'],
    example: 'ok',
  })
  status!: 'ok';
}
