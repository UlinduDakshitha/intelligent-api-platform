#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/3fdb00516ad3061482086b2ee47f5a86cba964e2864261e9152bf42f42e89a9c/contract';
import startContract from '../../snapshots/3fdb00516ad3061482086b2ee47f5a86cba964e2864261e9152bf42f42e89a9c/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/84c5d9b34a9ffcffd25ccfcc3eae6ca53829b38c6904f62eb9315a941e66b0c8/contract';
import endContract from '../../snapshots/84c5d9b34a9ffcffd25ccfcc3eae6ca53829b38c6904f62eb9315a941e66b0c8/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, fn, primaryKey, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'ApiRequestLog',
        columns: [
          col('apiKeyId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('endpoint', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('method', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('responseTimeMs', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('statusCode', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('userId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ApiRequestLog',
        index: 'ApiRequestLog_apiKeyId_idx_7bbbe9ea',
        columns: ['apiKeyId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ApiRequestLog',
        index: 'ApiRequestLog_userId_idx_a489d58a',
        columns: ['userId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'ApiRequestLog',
        foreignKey: {
          name: 'ApiRequestLog_apiKeyId_fkey',
          columns: ['apiKeyId'],
          references: { schema: 'public', table: 'ApiKey', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'ApiRequestLog',
        foreignKey: {
          name: 'ApiRequestLog_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
