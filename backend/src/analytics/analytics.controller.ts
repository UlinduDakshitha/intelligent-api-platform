
import {
  Controller,
  Get,
  UseGuards,
} from '@nestjs/common';

import { AnalyticsService } from './analytics.service.js';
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
  getAnalyticsOverview() {
    return this.analyticsService.getAnalyticsOverview();
  }

  @Get('total-requests')
  getTotalRequests() {
    return this.analyticsService.getTotalRequests();
  }

  @Get('status')
  getRequestStatusSummary() {
    return this.analyticsService.getRequestStatusSummary();
  }

  @Get('response-time')
  getAverageResponseTime() {
    return this.analyticsService.getAverageResponseTime();
  }

  @Get('api-keys')
  getApiKeyUsage() {
    return this.analyticsService.getApiKeyUsage();
  }

  @Get('recent')
  getRecentRequests() {
    return this.analyticsService.getRecentRequests();
  }
}
