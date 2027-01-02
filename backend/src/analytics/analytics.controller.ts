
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
  ApiOkResponse,
  ApiBadRequestResponse,
  ApiUnauthorizedResponse,
  ApiForbiddenResponse,
} from '@nestjs/swagger';

import { AnalyticsService } from './analytics.service.js';
import { AnalyticsFilter } from './dto/analytics-filter/analytics-filter.js';

import { TotalRequestsResponseDto } from './dto/responses/total-requests-response.dto/total-requests-response.dto.js';
import { RequestStatusResponseDto } from './dto/responses/request-status-response.dto/request-status-response.dto.js';
import { AverageResponseTimeResponseDto } from './dto/responses/average-response-time-response.dto/average-response-time-response.dto.js';
import { ApiKeyUsageResponseDto } from './dto/responses/api-key-usage-response.dto/api-key-usage-response.dto.js';
import { RecentRequestResponseDto } from './dto/responses/recent-request-response.dto/recent-request-response.dto.js';
import { AnalyticsOverviewResponseDto } from './dto/responses/analytics-overview-response.dto/analytics-overview-response.dto.js';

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
    description: 'Returns complete API analytics. Admin access required.',
  })
  @ApiOkResponse({
    description: 'Analytics overview retrieved successfully',
    type: AnalyticsOverviewResponseDto,
  })
  @ApiQuery({
    name: 'period',
    required: false,
    enum: ['24h', '7d', '30d', 'all'],
  })
  @ApiQuery({
    name: 'from',
    required: false,
    type: String,
    example: '2026-12-25',
  })
  @ApiQuery({
    name: 'to',
    required: false,
    type: String,
    example: '2027-01-01',
  })
  @ApiBadRequestResponse({
    description: 'Invalid analytics filter parameters',
  })
  @ApiUnauthorizedResponse({
    description: 'Authentication required or invalid access token',
  })
  @ApiForbiddenResponse({
    description: 'Admin access required',
  })
  getAnalyticsOverview(@Query() filter: AnalyticsFilter) {
    return this.analyticsService.getAnalyticsOverview(filter);
  }

  @Get('total-requests')
  @ApiOperation({
    summary: 'Get total API requests',
  })
  @ApiOkResponse({
    description: 'Total requests retrieved successfully',
    type: TotalRequestsResponseDto,
  })
  @ApiQuery({
    name: 'period',
    required: false,
    enum: ['24h', '7d', '30d', 'all'],
  })
  @ApiQuery({
    name: 'from',
    required: false,
    type: String,
    example: '2026-12-25',
  })
  @ApiQuery({
    name: 'to',
    required: false,
    type: String,
    example: '2027-01-01',
  })
  @ApiBadRequestResponse({
    description: 'Invalid analytics filter parameters',
  })
  @ApiUnauthorizedResponse({
    description: 'Authentication required or invalid access token',
  })
  @ApiForbiddenResponse({
    description: 'Admin access required',
  })
  getTotalRequests(@Query() filter: AnalyticsFilter) {
    return this.analyticsService.getTotalRequests(filter);
  }

  @Get('status')
  @ApiOperation({
    summary: 'Get API request status summary',
  })
  @ApiOkResponse({
    description: 'Request status summary retrieved successfully',
    type: RequestStatusResponseDto,
  })
  @ApiQuery({
    name: 'period',
    required: false,
    enum: ['24h', '7d', '30d', 'all'],
  })
  @ApiQuery({
    name: 'from',
    required: false,
    type: String,
    example: '2026-12-25',
  })
  @ApiQuery({
    name: 'to',
    required: false,
    type: String,
    example: '2027-01-01',
  })
  @ApiBadRequestResponse({
    description: 'Invalid analytics filter parameters',
  })
  @ApiUnauthorizedResponse({
    description: 'Authentication required or invalid access token',
  })
  @ApiForbiddenResponse({
    description: 'Admin access required',
  })
  getRequestStatusSummary(@Query() filter: AnalyticsFilter) {
    return this.analyticsService.getRequestStatusSummary(filter);
  }

  @Get('response-time')
  @ApiOperation({
    summary: 'Get average API response time',
  })
  @ApiOkResponse({
    description: 'Average response time retrieved successfully',
    type: AverageResponseTimeResponseDto,
  })
  @ApiQuery({
    name: 'period',
    required: false,
    enum: ['24h', '7d', '30d', 'all'],
  })
  @ApiQuery({
    name: 'from',
    required: false,
    type: String,
    example: '2026-12-25',
  })
  @ApiQuery({
    name: 'to',
    required: false,
    type: String,
    example: '2027-01-01',
  })
  @ApiBadRequestResponse({
    description: 'Invalid analytics filter parameters',
  })
  @ApiUnauthorizedResponse({
    description: 'Authentication required or invalid access token',
  })
  @ApiForbiddenResponse({
    description: 'Admin access required',
  })
  getAverageResponseTime(@Query() filter: AnalyticsFilter) {
    return this.analyticsService.getAverageResponseTime(filter);
  }

  @Get('api-keys')
  @ApiOperation({
    summary: 'Get API key usage analytics',
  })
  @ApiOkResponse({
    description: 'API key usage retrieved successfully',
    type: [ApiKeyUsageResponseDto],
  })
  @ApiQuery({
    name: 'period',
    required: false,
    enum: ['24h', '7d', '30d', 'all'],
  })
  @ApiQuery({
    name: 'from',
    required: false,
    type: String,
    example: '2026-12-25',
  })
  @ApiQuery({
    name: 'to',
    required: false,
    type: String,
    example: '2027-01-01',
  })
  @ApiBadRequestResponse({
    description: 'Invalid analytics filter parameters',
  })
  @ApiUnauthorizedResponse({
    description: 'Authentication required or invalid access token',
  })
  @ApiForbiddenResponse({
    description: 'Admin access required',
  })
  getApiKeyUsage(@Query() filter: AnalyticsFilter) {
    return this.analyticsService.getApiKeyUsage(filter);
  }

  @Get('recent')
  @ApiOperation({
    summary: 'Get recent API requests',
  })
  @ApiOkResponse({
    description: 'Recent API requests retrieved successfully',
    type: [RecentRequestResponseDto],
  })
  @ApiQuery({
    name: 'period',
    required: false,
    enum: ['24h', '7d', '30d', 'all'],
  })
  @ApiQuery({
    name: 'from',
    required: false,
    type: String,
    example: '2026-12-25',
  })
  @ApiQuery({
    name: 'to',
    required: false,
    type: String,
    example: '2027-01-01',
  })
  @ApiBadRequestResponse({
    description: 'Invalid analytics filter parameters',
  })
  @ApiUnauthorizedResponse({
    description: 'Authentication required or invalid access token',
  })
  @ApiForbiddenResponse({
    description: 'Admin access required',
  })
  getRecentRequests(@Query() filter: AnalyticsFilter) {
    return this.analyticsService.getRecentRequests(filter);
  }
}
