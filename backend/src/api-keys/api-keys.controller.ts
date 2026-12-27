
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
} from '@nestjs/common';

import type { Request } from 'express';

import { ApiKeysService } from './api-keys.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';

interface AuthenticatedRequest extends Request {
  user: {
    userId: number;
    email: string;
    role: string;
  };
}

@Controller({
  path: 'api-keys',
  version: '1',
})
@UseGuards(JwtAuthGuard)
export class ApiKeysController {
  constructor(
    private readonly apiKeysService: ApiKeysService,
  ) {}

  // Generate API Key
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async generateApiKey(
    @Req() req: AuthenticatedRequest,
    @Body() body: { name: string; expiresAt?: string },
  ) {
    if (
      !body.name ||
      typeof body.name !== 'string' ||
      !body.name.trim() ||
      body.name.length > 100
    ) {
      return {
        statusCode: 400,
        message: 'API key name is required (maximum 100 characters)',
      };
    }

    let expiresAt: Date | undefined;

    if (body.expiresAt !== undefined) {
      expiresAt = new Date(body.expiresAt);

      if (
        Number.isNaN(expiresAt.getTime()) ||
        expiresAt.getTime() <= Date.now()
      ) {
        return {
          statusCode: 400,
          message: 'Expiration date must be a valid future date',
        };
      }
    }

    return this.apiKeysService.generateApiKey(
      req.user.userId,
      body.name.trim(),
      expiresAt,
    );
  }

  // List API Keys
  @Get()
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
  async revokeApiKey(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.apiKeysService.revokeApiKey(
      req.user.userId,
      id,
    );
  }
}
