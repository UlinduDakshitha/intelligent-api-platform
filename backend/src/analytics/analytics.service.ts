
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class AnalyticsService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  // 1. Total API Requests
  async getTotalRequests() {
    const logs = await this.prisma.db.orm.public.ApiRequestLog.all();

    return {
      totalRequests: logs.length,
    };
  }

  // 2. Successful vs Failed Requests
  async getRequestStatusSummary() {
    const logs = await this.prisma.db.orm.public.ApiRequestLog.all();

    const successfulRequests = logs.filter(
      (log) => log.statusCode >= 200 && log.statusCode < 400,
    ).length;

    const failedRequests = logs.filter(
      (log) => log.statusCode >= 400,
    ).length;

    return {
      totalRequests: logs.length,
      successfulRequests,
      failedRequests,
    };
  }

  // 3. Average Response Time
  async getAverageResponseTime() {
    const logs = await this.prisma.db.orm.public.ApiRequestLog.all();

    if (logs.length === 0) {
      return {
        averageResponseTimeMs: 0,
      };
    }

    const totalResponseTime = logs.reduce(
      (total, log) => total + log.responseTimeMs,
      0,
    );

    return {
      averageResponseTimeMs: Number(
        (totalResponseTime / logs.length).toFixed(2),
      ),
    };
  }

  // 4. API Key-wise Usage
  async getApiKeyUsage() {
    const logs = await this.prisma.db.orm.public.ApiRequestLog.all();

    const usageMap = new Map<number, number>();

    for (const log of logs) {
      usageMap.set(
        log.apiKeyId,
        (usageMap.get(log.apiKeyId) ?? 0) + 1,
      );
    }

    return Array.from(usageMap.entries()).map(
      ([apiKeyId, totalRequests]) => ({
        apiKeyId,
        totalRequests,
      }),
    );
  }

  // 5. Recent API Requests
  async getRecentRequests() {
    const logs = await this.prisma.db.orm.public.ApiRequestLog.all();

    return logs
      .sort(
        (a, b) =>
          b.createdAt.getTime() - a.createdAt.getTime(),
      )
      .slice(0, 10)
      .map((log) => ({
        id: log.id,
        apiKeyId: log.apiKeyId,
        method: log.method,
        endpoint: log.endpoint,
        statusCode: log.statusCode,
        responseTimeMs: log.responseTimeMs,
        createdAt: log.createdAt,
      }));
  }

  // 6. Complete Analytics Overview
  async getAnalyticsOverview() {
    const [
      total,
      status,
      responseTime,
      apiKeyUsage,
      recentRequests,
    ] = await Promise.all([
      this.getTotalRequests(),
      this.getRequestStatusSummary(),
      this.getAverageResponseTime(),
      this.getApiKeyUsage(),
      this.getRecentRequests(),
    ]);

    return {
      totalRequests: total.totalRequests,
      successfulRequests: status.successfulRequests,
      failedRequests: status.failedRequests,
      averageResponseTimeMs:
        responseTime.averageResponseTimeMs,
      apiKeyUsage,
      recentRequests,
    };
  }
}
