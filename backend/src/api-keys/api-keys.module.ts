
import { Module } from '@nestjs/common';

import { ApiKeysController } from './api-keys.controller.js';
import { ApiKeysService } from './api-keys.service.js';
import { ApiKeyAuthGuard } from './guards/api-key-auth.guard.js';

import { RateLimiterModule } from '../rate-limiter/rate-limiter.module.js';
import { RateLimitGuard } from '../rate-limiter/guards/rate-limit/rate-limit.guard.js';

import { ApiLoggerInterceptor } from '../api-logger/api-logger/api-logger.interceptor.js';

@Module({
  imports: [
    RateLimiterModule,
  ],
  controllers: [
    ApiKeysController,
  ],
  providers: [
    ApiKeysService,
    ApiKeyAuthGuard,
    RateLimitGuard,
    ApiLoggerInterceptor,
  ],
  exports: [
    ApiKeysService,
    ApiKeyAuthGuard,
    RateLimitGuard,
    ApiLoggerInterceptor,
  ],
})
export class ApiKeysModule {}
