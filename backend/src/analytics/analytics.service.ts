
import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

export interface AnalyticsDateFilter {
  from?: string;
  to?: string;
  period?: '24h' | '7d' | '30d' | 'all';
}

@Injectable()
export class AnalyticsService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  // Get logs using date filters
  private async getFilteredLogs(filter: AnalyticsDateFilter = {}) {
    const now = new Date();

    let fromDate: Date | undefined;
    let toDate: Date | undefined;

    if (filter.period && filter.period !== 'all') {
      const periodMap = {
        '24h': 24 * 60 * 60 * 1000,
        '7d': 7 * 24 * 60 * 60 * 1000,
        '30d': 30 * 24 * 60 * 60 * 1000,
      };

      fromDate = new Date(
        now.getTime() - periodMap[filter.period],
      );
      toDate = now;
    } else if (filter.from || filter.to) {
      if (!filter.from || !filter.to) {
        throw new BadRequestException(
          'Both from and to dates are required',
        );
      }

      fromDate = new Date(filter.from);
      toDate = new Date(filter.to);

      if (
        Number.isNaN(fromDate.getTime()) ||
        Number.isNaN(toDate.getTime())
      ) {
        throw new BadRequestException('Invalid date format');
      }

      if (fromDate > toDate) {
        throw new BadRequestException(
          'From date cannot be later than to date',
        );
      }

      if (toDate > now) {
        throw new BadRequestException(
          'To date cannot be in the future',
        );
      }
    } else {
      return this.prisma.db.orm.public.ApiRequestLog.all();
    }

    const logs = await this.prisma.db.orm.public.ApiRequestLog.all();

    return logs.filter((log) => {
      const createdAt = log.createdAt.getTime();

      return (
        (!fromDate || createdAt >= fromDate.getTime()) &&
        (!toDate || createdAt <= toDate.getTime())
      );
    });
  }

  // 1. Total API Requests
  async getTotalRequests(filter: AnalyticsDateFilter = {}) {
    const logs = await this.getFilteredLogs(filter);

    return {
      totalRequests: logs.length,
    };
  }

  // 2. Successful vs Failed Requests
  async getRequestStatusSummary(filter: AnalyticsDateFilter = {}) {
    const logs = await this.getFilteredLogs(filter);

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
  async getAverageResponseTime(filter: AnalyticsDateFilter = {}) {
    const logs = await this.getFilteredLogs(filter);

    if (logs.length === 0) {
      return { averageResponseTimeMs: 0 };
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
  async getApiKeyUsage(filter: AnalyticsDateFilter = {}) {
    const logs = await this.getFilteredLogs(filter);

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
  async getRecentRequests(filter: AnalyticsDateFilter = {}) {
    const logs = await this.getFilteredLogs(filter);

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
  async getAnalyticsOverview(filter: AnalyticsDateFilter = {}) {
    const [
      total,
      status,
      responseTime,
      apiKeyUsage,
      recentRequests,
    ] = await Promise.all([
      this.getTotalRequests(filter),
      this.getRequestStatusSummary(filter),
      this.getAverageResponseTime(filter),
      this.getApiKeyUsage(filter),
      this.getRecentRequests(filter),
    ]);

    return {
      period: filter.period ?? 'custom/all',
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
