import { neon } from '@neondatabase/serverless';

let sqlClient = null;

/**
 * Returns a tagged-template SQL function connected to Neon.
 * @neondatabase/serverless works over HTTP, so it's safe to call
 * from Vercel serverless/edge functions without connection-pool
 * exhaustion issues you'd get from a traditional pg Pool.
 */
export function sql() {
  if (sqlClient) return sqlClient;
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('Missing DATABASE_URL environment variable.');
  sqlClient = neon(url);
  return sqlClient;
}
