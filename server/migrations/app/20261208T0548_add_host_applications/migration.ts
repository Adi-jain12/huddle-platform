#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/8cfd020abcb9dece954dc264724d1c70facc2f84b97c2ce121b98689065fa9b3/contract';
import startContract from '../../snapshots/8cfd020abcb9dece954dc264724d1c70facc2f84b97c2ce121b98689065fa9b3/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/d76febc00147cf945ef5301ebba7fb423940c75bcf1f41a1b0588a01b2e9cbbc/contract';
import endContract from '../../snapshots/d76febc00147cf945ef5301ebba7fb423940c75bcf1f41a1b0588a01b2e9cbbc/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'HostApplication',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('motivation', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('rejectionReason', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('reviewedAt', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('reviewedById', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('PENDING'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('userId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'HostApplication_status_check_56005a61',
            sql`"status" IN ('PENDING', 'APPROVED', 'REJECTED')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'HostApplicationCategory',
        columns: [
          col('categoryId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('hostApplicationId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'HostProfile',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('ACTIVE'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('userId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'HostProfile_status_check_b8f8a4d3',
            sql`"status" IN ('ACTIVE', 'SUSPENDED', 'REVOKED')`,
          ),
        ],
      }),
      this.addUnique({
        schema: 'public',
        table: 'HostApplicationCategory',
        constraint: 'HostApplicationCategory_hostApplicationId_categoryId_key',
        columns: ['hostApplicationId', 'categoryId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'HostProfile',
        constraint: 'HostProfile_userId_key',
        columns: ['userId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'HostApplication',
        index: 'HostApplication_reviewedById_idx_e2835478',
        columns: ['reviewedById'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'HostApplication',
        index: 'HostApplication_status_createdAt_idx_58610442',
        columns: ['status', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'HostApplication',
        index: 'HostApplication_userId_createdAt_idx_f726f04a',
        columns: ['userId', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'HostApplication',
        index: 'HostApplication_userId_idx_a489d58a',
        columns: ['userId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'HostApplicationCategory',
        index: 'HostApplicationCategory_categoryId_idx_15c304f2',
        columns: ['categoryId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'HostApplicationCategory',
        index: 'HostApplicationCategory_hostApplicationId_idx_f0582572',
        columns: ['hostApplicationId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'HostApplication',
        foreignKey: {
          name: 'HostApplication_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'HostApplication',
        foreignKey: {
          name: 'HostApplication_reviewedById_fkey',
          columns: ['reviewedById'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
          onDelete: 'setNull',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'HostApplicationCategory',
        foreignKey: {
          name: 'HostApplicationCategory_hostApplicationId_fkey',
          columns: ['hostApplicationId'],
          references: { schema: 'public', table: 'HostApplication', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'HostApplicationCategory',
        foreignKey: {
          name: 'HostApplicationCategory_categoryId_fkey',
          columns: ['categoryId'],
          references: { schema: 'public', table: 'ActivityCategory', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'HostProfile',
        foreignKey: {
          name: 'HostProfile_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
