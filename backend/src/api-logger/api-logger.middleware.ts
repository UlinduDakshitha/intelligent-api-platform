
import {
  Injectable,
  NestMiddleware,
  Logger,
} from '@nestjs/common';

import type { Request, Response, NextFunction } from 'express';

import { PrismaService } from '../prisma/prisma.service.js';

interface ApiKeyRequest extends Request {
  apiKey?: {
    id: number;
    userId: number;
    name: string;
  };
}

@Injectable()
export class ApiLoggerMiddleware implements NestMiddleware {
  private readonly logger = new Logger(ApiLoggerMiddleware.name);

  constructor(
    private readonly prisma: PrismaService,
  ) {}

  use(
    req: ApiKeyRequest,
    res: Response,
    next: NextFunction,
  ): void {
    const startTime = Date.now();

    res.on('finish', () => {
      const apiKey = req.apiKey;

      // Log only authenticated API-key requests.
      if (!apiKey) {
        return;
      }

      const responseTimeMs = Date.now() - startTime;

      void this.prisma.db.orm.public.ApiRequestLog.create({
        method: req.method,
        endpoint: req.originalUrl,
        statusCode: res.statusCode,
        responseTimeMs,
        apiKeyId: apiKey.id,
        userId: apiKey.userId,
      }).catch((error: unknown) => {
        this.logger.error(
          'Failed to save API request log',
          error instanceof Error ? error.stack : String(error),
        );
      });
    });

    next();
  }
}
