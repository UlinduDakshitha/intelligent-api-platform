
import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { db } from './db.js';

@Injectable()
export class PrismaService implements OnModuleDestroy {
  readonly db = db;

  async checkConnection(): Promise<boolean> {
    await this.db.connect();
    return true;
  }

  async onModuleDestroy() {
    await this.db.close();
  }
}
