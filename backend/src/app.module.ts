
import { Module } from '@nestjs/common';

import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { HealthController } from './modules/health/health.controller.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { AuthModule } from './auth/auth.module.js';
import { AdminController } from './admin/admin.controller.js';
import { ApiKeysModule } from './api-keys/api-keys.module.js';
import { RedisModule } from './redis/redis.module.js';
import { RateLimiterModule } from './rate-limiter/rate-limiter.module.js';
import { AnalyticsModule } from './analytics/analytics.module.js';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    ApiKeysModule,
    RedisModule,
    RateLimiterModule,
    AnalyticsModule,
  ],
  controllers: [
    AppController,
    HealthController,
    AdminController,
  ],
  providers: [
    AppService,
  ],
})
export class AppModule {}
