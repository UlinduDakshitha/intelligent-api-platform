
import { ApiProperty } from '@nestjs/swagger';

export class RequestStatusResponseDto {
  @ApiProperty({
    description: 'Total number of API requests',
    example: 150,
    minimum: 0,
  })
  totalRequests!: number;

  @ApiProperty({
    description: 'Number of successful API requests (HTTP 2xx and 3xx)',
    example: 140,
    minimum: 0,
  })
  successfulRequests!: number;

  @ApiProperty({
    description: 'Number of failed API requests (HTTP 4xx and 5xx)',
    example: 10,
    minimum: 0,
  })
  failedRequests!: number;
}
