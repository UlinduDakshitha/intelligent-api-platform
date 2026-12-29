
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

  // Generate API Key
  @Post()
  @UseGuards(JwtAuthGuard)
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

  // List API Keys
  @Get()
  @UseGuards(JwtAuthGuard)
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

  // Revoke API Key
  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async revokeApiKey(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.apiKeysService.revokeApiKey(
      req.user.userId,
      id,
    );
  }

  // Protected Resource with API Key + Rate Limiting
  @Get('protected-resource')
  @UseGuards(ApiKeyAuthGuard, RateLimitGuard)
  @UseInterceptors(ApiLoggerInterceptor)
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
