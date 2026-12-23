import pool from "./pool.js";

/** Delete magnet records whose created_at timestamp is more than 90 days old. */
export async function clearMagnetsOlderThan90Days() {
  const result = await pool.query(`
    DELETE FROM public.magnets
    WHERE created_at < CURRENT_TIMESTAMP - INTERVAL '90 days'
  `);

  console.log(`🧹 Removed ${result.rowCount} magnet row(s) older than 90 days.`);
  return result.rowCount;
}
