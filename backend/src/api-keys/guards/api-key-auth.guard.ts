
import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import { ApiKeysService } from '../api-keys.service.js';

interface ApiKeyRequest {
  headers: {
    'x-api-key'?: string;
  };
  apiKey?: {
    id: number;
    userId: number;
    name: string;
  };
}

@Injectable()
export class ApiKeyAuthGuard implements CanActivate {
  constructor(
    private readonly apiKeysService: ApiKeysService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<ApiKeyRequest>();

    const apiKey = request.headers['x-api-key'];

    if (!apiKey) {
      throw new UnauthorizedException('API key is required');
    }

    const savedKey = await this.apiKeysService.validateApiKey(apiKey);

    request.apiKey = {
      id: savedKey.id,
      userId: savedKey.userId,
      name: savedKey.name,
    };

    return true;
  }
}
