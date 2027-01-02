
import { ApiProperty } from '@nestjs/swagger';

export class ApiKeyUsageResponseDto {
  @ApiProperty({
    description: 'ID of the API key',
    example: 2,
    minimum: 1,
  })
  apiKeyId!: number;

  @ApiProperty({
    description: 'Total number of requests made using this API key',
    example: 120,
    minimum: 0,
  })
  totalRequests!: number;
}
