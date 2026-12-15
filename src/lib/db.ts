import { Pool } from "pg";

declare global {
  // eslint-disable-next-line no-var
  var __majma3Pool: Pool | undefined;
}

export function getPool(): Pool {
  if (!global.__majma3Pool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) throw new Error("DATABASE_URL is not set");
    global.__majma3Pool = new Pool({
      connectionString,
      max: 5,
      idleTimeoutMillis: 10_000,
      ssl: connectionString.includes("sslmode=require") || connectionString.includes("neon.tech")
        ? { rejectUnauthorized: false }
        : undefined,
    });
  }
  return global.__majma3Pool;
}

export async function q<T = any>(text: string, params: any[] = []): Promise<T[]> {
  const res = await getPool().query(text, params);
  return res.rows as T[];
}

export async function one<T = any>(text: string, params: any[] = []): Promise<T | null> {
  const rows = await q<T>(text, params);
  return rows[0] ?? null;
}
