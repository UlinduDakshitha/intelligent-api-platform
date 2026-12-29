
import {
  Injectable,
  OnModuleDestroy,
  OnModuleInit,
  ServiceUnavailableException,
} from '@nestjs/common';

import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private redis!: Redis;

  async onModuleInit() {
    const redisUrl = process.env['REDIS_URL'];

    this.redis = new Redis(
      redisUrl || 'redis://127.0.0.1:6379',
      {
        lazyConnect: true,
        maxRetriesPerRequest: 3,
        retryStrategy: (times) => Math.min(times * 500, 5000),
      },
    );

    try {
      await this.redis.connect();
      await this.redis.ping();
    } catch {
      throw new ServiceUnavailableException(
        'Unable to connect to Redis',
      );
    }
  }

  getClient(): Redis {
    if (!this.redis || this.redis.status !== 'ready') {
      throw new ServiceUnavailableException(
        'Redis is currently unavailable',
      );
    }

    return this.redis;
  }

  async onModuleDestroy() {
    if (this.redis && this.redis.status !== 'end') {
      await this.redis.quit();
    }
  }
}
