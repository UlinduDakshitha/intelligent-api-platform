#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/3fdb00516ad3061482086b2ee47f5a86cba964e2864261e9152bf42f42e89a9c/contract';
import endContract from '../../snapshots/3fdb00516ad3061482086b2ee47f5a86cba964e2864261e9152bf42f42e89a9c/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/a72b0c57f47e22be22c0b9601c114433e125d72606878ded2914e4449c72c008/contract';
import startContract from '../../snapshots/a72b0c57f47e22be22c0b9601c114433e125d72606878ded2914e4449c72c008/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'ApiKey',
        column: col('usageCount', 'int4', {
          notNull: true,
          default: lit(0),
          codecRef: { codecId: 'pg/int4@1' },
        }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
