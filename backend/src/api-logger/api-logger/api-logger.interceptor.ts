
import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';

import type { Request, Response } from 'express';
import { Observable, tap } from 'rxjs';

import { PrismaService } from '../../prisma/prisma.service.js';

interface ApiKeyRequest extends Request {
  apiKey?: {
    id: number;
    userId: number;
    name: string;
  };
}

@Injectable()
export class ApiLoggerInterceptor implements NestInterceptor {
  private readonly logger = new Logger(ApiLoggerInterceptor.name);

  constructor(
    private readonly prisma: PrismaService,
  ) {}

  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<unknown> {
    const request = context.switchToHttp().getRequest<ApiKeyRequest>();
    const response = context.switchToHttp().getResponse<Response>();

    const apiKey = request.apiKey;
    const startTime = Date.now();

    return next.handle().pipe(
      tap({
        complete: () => {
          if (!apiKey) {
            return;
          }

          const responseTimeMs = Date.now() - startTime;

          void this.prisma.db.orm.public.ApiRequestLog.create({
            method: request.method,
            endpoint: request.originalUrl,
            statusCode: response.statusCode,
            responseTimeMs,
            apiKeyId: apiKey.id,
            userId: apiKey.userId,
          }).catch((error: unknown) => {
            this.logger.error(
              'Failed to save API request log',
              error instanceof Error ? error.stack : String(error),
            );
          });
        },
      }),
    );
  }
}
