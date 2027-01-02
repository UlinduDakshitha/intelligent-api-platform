
import { ApiProperty } from '@nestjs/swagger';

export class TotalRequestsResponseDto {
  @ApiProperty({
    description: 'Total number of API requests within the selected period',
    example: 150,
    minimum: 0,
  })
  totalRequests!: number;
}
