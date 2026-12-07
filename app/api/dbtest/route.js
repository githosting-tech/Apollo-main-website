import pool from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const host = process.env.APOLLO_DB_HOST || process.env.DB_HOST || null;
  try {
    const [[info]] = await pool.query("SELECT DATABASE() AS db");
    const [tables] = await pool.query("SHOW TABLES");
    return Response.json({ ok: true, host, db: info.db, table_count: tables.length });
  } catch (e) {
    return Response.json({ ok: false, host, code: e.code, message: e.message });
  }
}