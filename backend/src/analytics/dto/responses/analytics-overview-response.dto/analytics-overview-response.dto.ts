
import { ApiProperty } from '@nestjs/swagger';

import { ApiKeyUsageResponseDto } from '../api-key-usage-response.dto/api-key-usage-response.dto.js';
import { RecentRequestResponseDto } from '../recent-request-response.dto/recent-request-response.dto.js';

export class AnalyticsOverviewResponseDto {
  @ApiProperty({
    description: 'Selected analytics period',
    example: '30d',
  })
  period!: string;

  @ApiProperty({
    description: 'Total number of API requests',
    example: 150,
  })
  totalRequests!: number;

  @ApiProperty({
    description: 'Number of successful requests',
    example: 140,
  })
  successfulRequests!: number;

  @ApiProperty({
    description: 'Number of failed requests',
    example: 10,
  })
  failedRequests!: number;

  @ApiProperty({
    description: 'Average API response time in milliseconds',
    example: 2.45,
  })
  averageResponseTimeMs!: number;

  @ApiProperty({
    description: 'API request usage grouped by API key',
    type: [ApiKeyUsageResponseDto],
  })
  apiKeyUsage!: ApiKeyUsageResponseDto[];

  @ApiProperty({
    description: 'Latest API requests (maximum 10)',
    type: [RecentRequestResponseDto],
  })
  recentRequests!: RecentRequestResponseDto[];
}
