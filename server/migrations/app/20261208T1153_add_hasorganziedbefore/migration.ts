#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/1d1866635439b12b0285bef301ba0c474afdfe72aa5d7f6bc6c067eea8ab2f27/contract';
import endContract from '../../snapshots/1d1866635439b12b0285bef301ba0c474afdfe72aa5d7f6bc6c067eea8ab2f27/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/d76febc00147cf945ef5301ebba7fb423940c75bcf1f41a1b0588a01b2e9cbbc/contract';
import startContract from '../../snapshots/d76febc00147cf945ef5301ebba7fb423940c75bcf1f41a1b0588a01b2e9cbbc/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'HostApplication',
        column: col('hasOrganizedBefore', 'bool', { codecRef: { codecId: 'pg/bool@1' } }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
