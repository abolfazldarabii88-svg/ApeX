import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const root = dirname(dirname(fileURLToPath(import.meta.url)));
const required = [
  'README.md','.env.example','supabase/config.toml','supabase/seed.sql',
  'supabase/migrations/20261224000000_apex_core.sql',
  'supabase/migrations/20261224000001_apex_storage.sql',
  'supabase/migrations/20261224000002_order_lifecycle.sql',
  'supabase/migrations/20261224000003_production_hardening.sql',
  'supabase/migrations/20261224000004_integrity_fixes.sql',
  'src/database.types.ts','docs/API.md',
  'supabase/functions/create-order/index.ts','supabase/functions/validate-coupon/index.ts','supabase/functions/admin-analytics/index.ts'
];
for (const file of required) if (!existsSync(join(root,file))) throw new Error(`Missing ${file}`);
const schema = readFileSync(join(root,'supabase/migrations/20261224000000_apex_core.sql'),'utf8');
for (const name of ['profiles','addresses','categories','brands','products','product_images','product_variants','inventory','carts','cart_items','wishlists','wishlist_items','orders','order_items','payments','coupons','reviews','product_comparisons','newsletter_subscribers','contact_messages']) {
  if (!schema.includes(`create table public.${name}`)) throw new Error(`Missing table ${name}`);
}
if ((schema.match(/enable row level security/g) ?? []).length < 20) throw new Error('RLS not enabled on all application tables');
if (!schema.includes('create or replace function public.create_order')) throw new Error('Transactional checkout RPC missing');
const migrationFiles = required.filter((file) => file.startsWith('supabase/migrations/'));
if (new Set(migrationFiles).size !== migrationFiles.length) throw new Error('Migration filenames must be unique');
const hardening = readFileSync(join(root,'supabase/migrations/20261224000003_production_hardening.sql'),'utf8');
for (const fn of ['search_products','finalize_paid_order','admin_update_order_status']) if (!hardening.includes(`function public.${fn}`)) throw new Error(`Missing hardening RPC ${fn}`);
const fixes = readFileSync(join(root,'supabase/migrations/20261224000004_integrity_fixes.sql'),'utf8');
for (const marker of ['profiles_protect_role','coupon_redemptions','Only unpaid pending orders','admin_analytics','expire_pending_orders']) if (!fixes.includes(marker)) throw new Error(`Missing integrity fix ${marker}`);
const types = readFileSync(join(root,'src/database.types.ts'),'utf8');
for (const fn of ['admin_analytics','expire_pending_orders']) if (!types.includes(`${fn}:`)) throw new Error(`Missing TypeScript type for ${fn}`);
const seed = readFileSync(join(root,'supabase/seed.sql'),'utf8');
if (/,'active',[^\n]*,\d+,0,/.test(seed)) throw new Error('Seed has a compare_at_price that violates the product price constraint');
console.log(`APEX backend artifact check passed: ${required.length} required files, 20 domain tables, RLS, checkout RPC, and integrity migrations.`);
