import {
  Controller,
  Get,
  UseGuards,
  Query,
} from '@nestjs/common';

import { AnalyticsService } from './analytics.service.js';
import { AnalyticsFilter } from './dto/analytics-filter/analytics-filter.js';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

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
  getAnalyticsOverview(@Query() filter: AnalyticsFilter) {
    return this.analyticsService.getAnalyticsOverview(filter);
  }

  @Get('total-requests')
  getTotalRequests(@Query() filter: AnalyticsFilter) {
    return this.analyticsService.getTotalRequests(filter);
  }

  @Get('status')
  getRequestStatusSummary(@Query() filter: AnalyticsFilter) {
    return this.analyticsService.getRequestStatusSummary(filter);
  }

  @Get('response-time')
  getAverageResponseTime(@Query() filter: AnalyticsFilter) {
    return this.analyticsService.getAverageResponseTime(filter);
  }

  @Get('api-keys')
  getApiKeyUsage(@Query() filter: AnalyticsFilter) {
    return this.analyticsService.getApiKeyUsage(filter);
  }

  @Get('recent')
  getRecentRequests(@Query() filter: AnalyticsFilter) {
    return this.analyticsService.getRecentRequests(filter);
  }
}