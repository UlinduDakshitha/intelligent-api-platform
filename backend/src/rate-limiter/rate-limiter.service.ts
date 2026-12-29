
import {
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';

import { RedisService } from '../redis/redis.service.js';

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
}

@Injectable()
export class RateLimiterService {
  constructor(private readonly redisService: RedisService) {}

  async consume(
    apiKeyId: number,
    limit = 100,
    windowSeconds = 60,
  ): Promise<RateLimitResult> {
    const redis = this.redisService.getClient();
    const key = `rate-limit:api-key:${apiKeyId}`;

    try {
      // Atomic Redis script prevents race conditions.
      const result = await redis.eval(
        `
        local current = redis.call('INCR', KEYS[1])
        if current == 1 then
          redis.call('EXPIRE', KEYS[1], ARGV[1])
        end
        local ttl = redis.call('TTL', KEYS[1])
        return {current, ttl}
        `,
        1,
        key,
        String(windowSeconds),
      ) as [number, number];

      const current = Number(result[0]);
      const ttl = Number(result[1]);

      if (!Number.isFinite(current) || ttl < 0) {
        throw new Error('Invalid Redis rate limit response');
      }

      return {
        allowed: current <= limit,
        limit,
        remaining: Math.max(0, limit - current),
        resetAt: Date.now() + ttl * 1000,
      };
    } catch {
      throw new ServiceUnavailableException(
        'Rate limiting service is unavailable',
      );
    }
  }
}
