/**
 * Exports every database table to JSON: backups/<date>_<time>/<table>.json
 *
 *   node scripts/backup.mjs
 *
 * Needs NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (read from .env.local if present).
 * The files hold customers' names, phone numbers and addresses: keep them private.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
try {
  process.loadEnvFile(join(root, ".env.local"));
} catch (e) {
  if (e.code !== "ENOENT") throw e;
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (in .env.local) first.");
  process.exit(1);
}

// table -> columns that give a stable order for paging. Add new tables here.
const TABLES = {
  addresses: ["id"],
  blog_posts: ["id"],
  bundle_items: ["bundle_id", "product_id"],
  bundles: ["id"],
  contact_messages: ["id"],
  newsletter_subscribers: ["id"],
  order_items: ["id"],
  orders: ["id"],
  products: ["id"],
  profiles: ["id"],
  promo_codes: ["id"],
  rate_limits: ["id"],
  reviews: ["id"],
  settings: ["id"],
  wholesale_inquiries: ["id"],
};
const PAGE = 1000;

const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

async function readAll(table, orderBy) {
  const rows = [];
  for (;;) {
    let query = db.from(table).select("*", { count: "exact" });
    for (const column of orderBy) query = query.order(column);
    const { data, error, count } = await query.range(rows.length, rows.length + PAGE - 1);
    if (error) throw new Error(error.message);
    rows.push(...data);
    // Compare with the total, not with PAGE: the project may cap a response below 1000 rows.
    if (data.length === 0 || rows.length >= count) return rows;
  }
}

const stamp = new Date().toISOString().slice(0, 16).replace("T", "_").replace(":", "");
const dir = join(root, "backups", stamp);
mkdirSync(dir, { recursive: true, mode: 0o700 });

let failed = 0;
for (const [table, orderBy] of Object.entries(TABLES)) {
  try {
    const rows = await readAll(table, orderBy);
    writeFileSync(join(dir, `${table}.json`), JSON.stringify(rows, null, 2), { mode: 0o600 });
    console.log(`${table}: ${rows.length} rows`);
  } catch (e) {
    failed++;
    console.error(`${table}: FAILED (${e.message})`);
  }
}

console.log(failed ? `\n${failed} table(s) FAILED. Partial backup in ${dir}` : `\nBackup complete: ${dir}`);
process.exitCode = failed ? 1 : 0;
