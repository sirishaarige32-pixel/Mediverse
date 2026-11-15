import { PoolClient } from 'pg';
import { pool } from './pool.js';

export interface TransactionContext {
  userId?: string;
  actor?: string;
}

export async function withTransaction<T>(
  callback: (client: PoolClient) => Promise<T>,
  ctx?: TransactionContext
): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN;');

    if (ctx?.userId) {
      await client.query("SELECT set_config('app.user_id', $1, true);", [ctx.userId]);
    }
    if (ctx?.actor) {
      await client.query("SELECT set_config('app.actor', $1, true);", [ctx.actor]);
    }

    const result = await callback(client);
    await client.query('COMMIT;');
    return result;
  } catch (error) {
    await client.query('ROLLBACK;');
    throw error;
  } finally {
    client.release();
  }
}
