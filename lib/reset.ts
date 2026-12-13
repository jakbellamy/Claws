import { PEOPLE } from "@/santa.config";
import { pool, ready } from "./db";
import { hmac, safeEq } from "./auth";

export const sign = (name: string, exp: number, hash: string) =>
  hmac(`reset|${name}|${exp}|${hash}`);

export async function checkResetToken(
  token: string
): Promise<{ name: string; hash: string } | null> {
  const [n, e, sig] = token.split(".");
  const exp = Number(e);
  if (!n || !sig || !(exp > Date.now())) return null;
  let name: string;
  try {
    name = decodeURIComponent(n);
  } catch {
    return null;
  }
  if (!PEOPLE.includes(name)) return null;
  await ready();
  const { rows } = await pool.query("SELECT password_hash FROM users WHERE name=$1", [name]);
  const hash: string | null = rows[0]?.password_hash;
  if (!hash || !safeEq(sig, sign(name, exp, hash))) return null;
  return { name, hash };
}
