
import {
  Controller,
  Get,
  UseGuards,
} from '@nestjs/common';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

@Controller({
  path: 'admin',
  version: '1',
})
@UseGuards(JwtAuthGuard, RolesGuard)
export class AdminController {
  @Get('dashboard')
  @Roles('ADMIN')
  getDashboard() {
    return {
      message: 'Welcome to Admin Dashboard',
      access: 'ADMIN',
      features: [
        'User Management',
        'API Management',
        'System Monitoring',
      ],
    };
  }
}
