import { neon } from '@neondatabase/serverless';

export function getSql(databaseUrl?: string) {
  const url =
    databaseUrl ||
    (typeof process !== 'undefined' ? process.env.DATABASE_URL : undefined);
  if (!url) {
    throw new Error('DATABASE_URL environment variable is not set');
  }
  return neon(url);
}
