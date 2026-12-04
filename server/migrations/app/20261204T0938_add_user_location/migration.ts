#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/8cfd020abcb9dece954dc264724d1c70facc2f84b97c2ce121b98689065fa9b3/contract';
import endContract from '../../snapshots/8cfd020abcb9dece954dc264724d1c70facc2f84b97c2ce121b98689065fa9b3/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/e460911e38a1e2f97681f914c1b72dac19f079d8fc5fc35c34ec372c1c47e43c/contract';
import startContract from '../../snapshots/e460911e38a1e2f97681f914c1b72dac19f079d8fc5fc35c34ec372c1c47e43c/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'User',
        column: col('location', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
