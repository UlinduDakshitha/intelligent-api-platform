
import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';

@Controller({
  path: 'health',
  version: '1',
})
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  getHealth() {
    return {
      status: 'ok',
      service: 'intelligent-api-platform',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    };
  }

  @Get('database')
  async getDatabaseHealth() {
    await this.prisma.checkConnection();

    return {
      status: 'ok',
      database: 'connected',
      provider: 'postgresql',
      timestamp: new Date().toISOString(),
    };
  }
}
