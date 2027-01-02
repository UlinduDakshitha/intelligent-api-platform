
import { ApiProperty } from '@nestjs/swagger';

export class RecentRequestResponseDto {
  @ApiProperty({
    description: 'Unique request log ID',
    example: 1,
  })
  id!: number;

  @ApiProperty({
    description: 'API key ID used for the request',
    example: 2,
  })
  apiKeyId!: number;

  @ApiProperty({
    description: 'HTTP request method',
    example: 'GET',
  })
  method!: string;

  @ApiProperty({
    description: 'Requested API endpoint',
    example: '/api/v1/api-keys/protected-resource',
  })
  endpoint!: string;

  @ApiProperty({
    description: 'HTTP response status code',
    example: 200,
  })
  statusCode!: number;

  @ApiProperty({
    description: 'Request processing time in milliseconds',
    example: 2,
  })
  responseTimeMs!: number;

  @ApiProperty({
    description: 'Date and time when the request was recorded',
    example: '2027-01-02T05:30:00.000Z',
    type: String,
    format: 'date-time',
  })
  createdAt!: Date;
}
