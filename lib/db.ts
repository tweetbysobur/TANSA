import pg from "pg";

pg.types.setTypeParser(20, Number); // bigint ids stay far below 2^53

export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 5 });

export async function query<T>(sql: string, values: unknown[] = []): Promise<T[]> {
  return (await pool.query(sql, values)).rows as T[];
}
