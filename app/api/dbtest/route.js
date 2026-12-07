import pool from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [[info]] = await pool.query("SELECT DATABASE() AS db");
    const [tables] = await pool.query("SHOW TABLES");
    return Response.json({ ok: true, db: info.db, table_count: tables.length });
  } catch (e) {
    return Response.json({ ok: false, code: e.code, message: e.message });
  }
}