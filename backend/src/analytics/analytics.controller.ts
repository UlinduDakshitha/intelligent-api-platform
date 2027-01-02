
import {
  Controller,
  Get,
  UseGuards,
  Query,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';

import { AnalyticsService } from './analytics.service.js';
import { AnalyticsFilter } from './dto/analytics-filter/analytics-filter.js';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

@ApiTags('Analytics')
@ApiBearerAuth()
@Controller({
  path: 'analytics',
  version: '1',
})
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class AnalyticsController {
  constructor(
    private readonly analyticsService: AnalyticsService,
  ) {}

  @Get('overview')
  @ApiOperation({
    summary: 'Get complete analytics overview',
    description: 'Returns total requests, successful and failed requests, average response time, API key usage, and recent requests. Admin access required.',
  })
  @ApiQuery({ name: 'period', required: false, enum: ['24h', '7d', '30d', 'all'] })
  @ApiQuery({ name: 'from', required: false, type: String, example: '2026-12-25' })
  @ApiQuery({ name: 'to', required: false, type: String, example: '2027-01-01' })
  getAnalyticsOverview(@Query() filter: AnalyticsFilter) {
    return this.analyticsService.getAnalyticsOverview(filter);
  }

  @Get('total-requests')
  @ApiOperation({
    summary: 'Get total API requests',
    description: 'Returns the total number of logged API requests for the selected period or date range.',
  })
  @ApiQuery({ name: 'period', required: false, enum: ['24h', '7d', '30d', 'all'] })
  @ApiQuery({ name: 'from', required: false, type: String, example: '2026-12-25' })
  @ApiQuery({ name: 'to', required: false, type: String, example: '2027-01-01' })
  getTotalRequests(@Query() filter: AnalyticsFilter) {
    return this.analyticsService.getTotalRequests(filter);
  }

  @Get('status')
  @ApiOperation({
    summary: 'Get API request status summary',
    description: 'Returns successful and failed API request counts.',
  })
  @ApiQuery({ name: 'period', required: false, enum: ['24h', '7d', '30d', 'all'] })
  @ApiQuery({ name: 'from', required: false, type: String, example: '2026-12-25' })
  @ApiQuery({ name: 'to', required: false, type: String, example: '2027-01-01' })
  getRequestStatusSummary(@Query() filter: AnalyticsFilter) {
    return this.analyticsService.getRequestStatusSummary(filter);
  }

  @Get('response-time')
  @ApiOperation({
    summary: 'Get average API response time',
    description: 'Returns the average response time in milliseconds.',
  })
  @ApiQuery({ name: 'period', required: false, enum: ['24h', '7d', '30d', 'all'] })
  @ApiQuery({ name: 'from', required: false, type: String, example: '2026-12-25' })
  @ApiQuery({ name: 'to', required: false, type: String, example: '2027-01-01' })
  getAverageResponseTime(@Query() filter: AnalyticsFilter) {
    return this.analyticsService.getAverageResponseTime(filter);
  }

  @Get('api-keys')
  @ApiOperation({
    summary: 'Get API key usage analytics',
    description: 'Returns request counts grouped by API key.',
  })
  @ApiQuery({ name: 'period', required: false, enum: ['24h', '7d', '30d', 'all'] })
  @ApiQuery({ name: 'from', required: false, type: String, example: '2026-12-25' })
  @ApiQuery({ name: 'to', required: false, type: String, example: '2027-01-01' })
  getApiKeyUsage(@Query() filter: AnalyticsFilter) {
    return this.analyticsService.getApiKeyUsage(filter);
  }

  @Get('recent')
  @ApiOperation({
    summary: 'Get recent API requests',
    description: 'Returns the latest API request logs for the selected period.',
  })
  @ApiQuery({ name: 'period', required: false, enum: ['24h', '7d', '30d', 'all'] })
  @ApiQuery({ name: 'from', required: false, type: String, example: '2026-12-25' })
  @ApiQuery({ name: 'to', required: false, type: String, example: '2027-01-01' })
  getRecentRequests(@Query() filter: AnalyticsFilter) {
    return this.analyticsService.getRecentRequests(filter);
  }
}
