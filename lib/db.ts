import { Pool } from "pg";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }, // обязательно для Supabase
});

export default pool;

// Получаем схему всех таблиц автоматически
export async function getSchema(): Promise<string> {
  const result = await pool.query(`
    SELECT 
      table_name,
      column_name,
      data_type
    FROM information_schema.columns
    WHERE table_schema = 'public'
    ORDER BY table_name, ordinal_position
  `);

  // Группируем по таблицам
  const schema: Record<string, string[]> = {};
  for (const row of result.rows) {
    if (!schema[row.table_name]) schema[row.table_name] = [];
    schema[row.table_name].push(`${row.column_name} (${row.data_type})`);
  }

  return Object.entries(schema)
    .map(([table, cols]) => `${table}: ${cols.join(", ")}`)
    .join("\n");
}

export async function executeQuery(sql: string): Promise<any[]> {
  // Защита — только SELECT
  const clean = sql.trim().toLowerCase();
  if (!clean.startsWith("select")) {
    throw new Error("Only SELECT queries are allowed");
  }
  const result = await pool.query(sql);
  return result.rows;
}
