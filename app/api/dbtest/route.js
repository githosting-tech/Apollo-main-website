
import pool from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const host = process.env.DB_HOST || null;

  try {
    const [[info]] = await pool.query(
      "SELECT DATABASE() AS db"
    );

    const [tables] = await pool.query("SHOW TABLES");

    return Response.json({
      diagnostic_version: "godaddy-db-check-v2",
      ok: true,
      host,
      db: info.db,
      table_count: tables.length,
    });
  } catch (e) {
    return Response.json({
      diagnostic_version: "godaddy-db-check-v2",
      ok: false,
      host,
      port: process.env.DB_PORT || null,
      db_name: process.env.DB_NAME || null,
      has_host: Boolean(process.env.DB_HOST),
      has_user: Boolean(process.env.DB_USER),
      has_password: Boolean(process.env.DB_PASSWORD),
      code: e.code,
      message: e.message,
    });
  }
}
