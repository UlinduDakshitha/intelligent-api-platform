
import { ApiProperty } from '@nestjs/swagger';

export class AverageResponseTimeResponseDto {
  @ApiProperty({
    description: 'Average API response time in milliseconds',
    example: 2.45,
    minimum: 0,
  })
  averageResponseTimeMs!: number;
}
