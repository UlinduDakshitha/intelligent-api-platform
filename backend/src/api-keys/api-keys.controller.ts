
import {
  Controller,
  Post,
  Get,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  Req,
  UseGuards,
  HttpCode,
  HttpStatus,
  BadRequestException,
  UseInterceptors,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiSecurity,
} from '@nestjs/swagger';

import type { Request } from 'express';

import { ApiKeysService } from './api-keys.service.js';
import { CreateApiKeyDto } from './dto/create-api-key.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { ApiKeyAuthGuard } from './guards/api-key-auth.guard.js';
import { RateLimitGuard } from '../rate-limiter/guards/rate-limit/rate-limit.guard.js';
import { ApiLoggerInterceptor } from '../api-logger/api-logger/api-logger.interceptor.js';

interface AuthenticatedRequest extends Request {
  user: {
    userId: number;
    email: string;
    role: string;
  };
}

interface ApiKeyAuthenticatedRequest extends Request {
  apiKey: {
    id: number;
    userId: number;
    name: string;
  };
}

@Controller({
  path: 'api-keys',
  version: '1',
})
export class ApiKeysController {
  constructor(
    private readonly apiKeysService: ApiKeysService,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Generate a new API key' })
  @ApiBody({ type: CreateApiKeyDto })
  @HttpCode(HttpStatus.CREATED)
  async generateApiKey(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CreateApiKeyDto,
  ) {
    const name = dto.name.trim();

    if (!name) {
      throw new BadRequestException(
        'API key name cannot be empty',
      );
    }

    let expiresAt: Date | undefined;

    if (dto.expiresAt) {
      expiresAt = new Date(dto.expiresAt);

      if (
        Number.isNaN(expiresAt.getTime()) ||
        expiresAt.getTime() <= Date.now()
      ) {
        throw new BadRequestException(
          'Expiration date must be in the future',
        );
      }
    }

    return this.apiKeysService.generateApiKey(
      req.user.userId,
      name,
      expiresAt,
    );
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List authenticated user API keys' })
  async listApiKeys(
    @Req() req: AuthenticatedRequest,
  ) {
    return {
      message: 'API keys retrieved successfully',
      keys: await this.apiKeysService.listApiKeys(
        req.user.userId,
      ),
    };
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Revoke an API key' })
  @ApiParam({
    name: 'id',
    description: 'API key ID',
    example: 2,
  })
  async revokeApiKey(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.apiKeysService.revokeApiKey(
      req.user.userId,
      id,
    );
  }

  @Get('protected-resource')
  @UseGuards(ApiKeyAuthGuard, RateLimitGuard)
  @UseInterceptors(ApiLoggerInterceptor)
  @ApiSecurity('api-key')
  @ApiOperation({
    summary: 'Access protected resource using an API key',
    description:
      'Requires a valid API key in the x-api-key header. Requests are rate limited.',
  })
  async accessProtectedResource(
    @Req() req: ApiKeyAuthenticatedRequest,
  ) {
    return {
      message: 'API key authentication successful',
      apiKey: {
        id: req.apiKey.id,
        name: req.apiKey.name,
      },
      data: {
        platform: 'Intelligent API Management Platform',
        access: 'GRANTED',
      },
    };
  }
}
