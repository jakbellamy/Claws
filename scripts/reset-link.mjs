import { createHmac } from "crypto";
import pg from "pg";

const name = process.argv[2];
const secret = process.env.APP_SECRET;
const base = process.env.BASE_URL || "http://localhost:3000";
if (!name || !secret || !process.env.DATABASE_URL) {
  console.error("usage: node --env-file=.env.local scripts/reset-link.mjs <Name>  (BASE_URL optional)");
  process.exit(1);
}

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const { rows } = await pool.query("SELECT password_hash FROM users WHERE name=$1", [name]);
await pool.end();
const hash = rows[0]?.password_hash;
if (!rows.length) {
  console.error(`no such user: ${name}`);
  process.exit(1);
}
if (!hash) {
  console.error(`${name} has no password yet; they can just sign in to set one.`);
  process.exit(1);
}

const exp = Date.now() + 60 * 60 * 1000;
const sig = createHmac("sha256", secret).update(`reset|${name}|${exp}|${hash}`).digest("hex");
console.log(`${base}/reset-password?t=${encodeURIComponent(name)}.${exp}.${sig}`);
console.log("valid for 1 hour, works once");
