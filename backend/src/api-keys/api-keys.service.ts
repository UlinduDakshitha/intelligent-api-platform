
import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';

import { createHash, randomBytes } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class ApiKeysService {
  constructor(private readonly prisma: PrismaService) {}

  private hashApiKey(apiKey: string): string {
    return createHash('sha256').update(apiKey).digest('hex');
  }

  async generateApiKey(
    userId: number,
    name: string,
    expiresAt?: Date,
  ) {
    const randomPart = randomBytes(32).toString('hex');

    const apiKey = `inp_${randomPart}`;
    const keyPrefix = apiKey.substring(0, 12);
    const keyHash = this.hashApiKey(apiKey);

    const savedKey = await this.prisma.db.orm.public.ApiKey.create({
      name,
      keyPrefix,
      keyHash,
      userId,
      ...(expiresAt ? { expiresAt } : {}),
    });

    return {
      message: 'API key generated successfully',
      apiKey,
      key: {
        id: savedKey.id,
        name: savedKey.name,
        keyPrefix: savedKey.keyPrefix,
        isActive: savedKey.isActive,
        expiresAt: savedKey.expiresAt,
        createdAt: savedKey.createdAt,
      },
      warning: 'Save this API key securely. It cannot be retrieved again.',
    };
  }

  
async validateApiKey(apiKey: string) {
  if (!apiKey || !apiKey.startsWith('inp_')) {
    throw new UnauthorizedException('Invalid API key');
  }

  const keyHash = this.hashApiKey(apiKey);

  const savedKey = await this.prisma.db.orm.public.ApiKey
    .where({ keyHash })
    .first();

  if (
    !savedKey ||
    !savedKey.isActive ||
    savedKey.revokedAt ||
    (savedKey.expiresAt &&
      savedKey.expiresAt.getTime() <= Date.now())
  ) {
    throw new UnauthorizedException('Invalid or expired API key');
  }

  const updatedKey = await this.prisma.db.orm.public.ApiKey
    .where({
      id: savedKey.id,
      isActive: true,
      revokedAt: null,
    })
    .updateFirst({
      lastUsedAt: new Date(),
      usageCount: savedKey.usageCount + 1,
    });

  if (!updatedKey) {
    throw new UnauthorizedException('API key is no longer valid');
  }

  return updatedKey;
}


  async listApiKeys(userId: number) {
    const keys = await this.prisma.db.orm.public.ApiKey
      .where({ userId })
      .all();

    return keys.map((key) => ({
      id: key.id,
      name: key.name,
      keyPrefix: key.keyPrefix,
      isActive: key.isActive,
      lastUsedAt: key.lastUsedAt,
      usageCount: key.usageCount,
      expiresAt: key.expiresAt,
      revokedAt: key.revokedAt,
      createdAt: key.createdAt,
    }));
  }

  async revokeApiKey(userId: number, keyId: number) {
    const key = await this.prisma.db.orm.public.ApiKey
      .where({
        id: keyId,
        userId,
      })
      .first();

    if (!key) {
      throw new NotFoundException('API key not found');
    }

    if (!key.isActive || key.revokedAt) {
      throw new NotFoundException('API key is already revoked');
    }

    const revokedKey = await this.prisma.db.orm.public.ApiKey
      .where({
        id: keyId,
        userId,
      })
      .updateFirst({
        isActive: false,
        revokedAt: new Date(),
      });

    if (!revokedKey) {
      throw new NotFoundException('API key could not be revoked');
    }

    return {
      message: 'API key revoked successfully',
      keyId,
    };
  }
}
