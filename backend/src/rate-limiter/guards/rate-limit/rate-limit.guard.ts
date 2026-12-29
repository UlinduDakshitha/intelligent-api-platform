import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import { RateLimiterService } from '../../rate-limiter.service.js';

interface ApiKeyRequest {
  apiKey?: {
    id: number;
    userId: number;
    name: string;
  };
}

@Injectable()
export class RateLimitGuard implements CanActivate {
  constructor(
    private readonly rateLimiterService: RateLimiterService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<ApiKeyRequest>();
    const response = context.switchToHttp().getResponse();

    const apiKey = request.apiKey;

    if (!apiKey) {
      throw new UnauthorizedException('API key authentication is required');
    }

    const result = await this.rateLimiterService.consume(
      apiKey.id,
      100,
      60,
    );

    response.setHeader('X-RateLimit-Limit', result.limit);
    response.setHeader('X-RateLimit-Remaining', result.remaining);
    response.setHeader(
      'X-RateLimit-Reset',
      Math.ceil(result.resetAt / 1000),
    );

    if (!result.allowed) {
      response.setHeader(
        'Retry-After',
        Math.max(1, Math.ceil((result.resetAt - Date.now()) / 1000)),
      );

      throw new HttpException(
        'API rate limit exceeded',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    return true;
  }
}