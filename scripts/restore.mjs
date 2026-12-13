import { readFileSync } from "fs";
import pg from "pg";

const ORDER = ["users", "draw", "redraw_votes", "flair", "wall", "wall_comments", "post_likes", "comment_likes"];
const [file, yes] = process.argv.slice(2);
if (!file || yes !== "--yes") {
  console.error("usage: node --env-file=.env.local scripts/restore.mjs backups/<file>.json --yes");
  console.error("this REPLACES the contents of every table in the snapshot");
  process.exit(1);
}

const snap = JSON.parse(readFileSync(file, "utf8"));
const tables = ORDER.filter((t) => t in snap.tables);
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const c = await pool.connect();
try {
  await c.query("BEGIN");
  await c.query(`TRUNCATE ${tables.join(", ")} RESTART IDENTITY CASCADE`);
  for (const t of tables) {
    await c.query(`INSERT INTO ${t} SELECT * FROM json_populate_recordset(null::${t}, $1)`, [
      JSON.stringify(snap.tables[t]),
    ]);
  }
  for (const [t, col] of [["wall", "id"], ["wall_comments", "id"]]) {
    if (tables.includes(t))
      await c.query(`SELECT setval(pg_get_serial_sequence('${t}', '${col}'), COALESCE((SELECT max(${col}) FROM ${t}), 0) + 1, false)`);
  }
  await c.query("COMMIT");
  for (const t of tables) console.log(`${t}: ${snap.tables[t].length} rows restored`);
} catch (e) {
  await c.query("ROLLBACK");
  throw e;
} finally {
  c.release();
  await pool.end();
}
