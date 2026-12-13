import { mkdirSync, writeFileSync } from "fs";
import pg from "pg";

const TABLES = ["users", "draw", "redraw_votes", "flair", "wall", "wall_comments", "post_likes", "comment_likes"];
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const c = await pool.connect();
const snap = { taken: new Date().toISOString(), tables: {} };
try {
  await c.query("BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY");
  for (const t of TABLES) {
    const exists = (await c.query("SELECT to_regclass($1) AS r", [t])).rows[0].r;
    if (exists) snap.tables[t] = (await c.query(`SELECT * FROM ${t}`)).rows;
  }
  await c.query("COMMIT");
} finally {
  c.release();
  await pool.end();
}

mkdirSync("backups", { recursive: true });
const file = `backups/snapshot-${snap.taken.replace(/[:.]/g, "-")}.json`;
writeFileSync(file, JSON.stringify(snap), { mode: 0o600 });
console.log(file);
for (const [t, rows] of Object.entries(snap.tables)) console.log(`${t}: ${rows.length} rows`);
