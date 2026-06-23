import { readFileSync, existsSync } from "fs";
import { resolve } from "path";

function loadEnv() {
  const path = resolve(process.cwd(), ".env.local");
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const i = trimmed.indexOf("=");
    if (i === -1) continue;
    const key = trimmed.slice(0, i).trim();
    const val = trimmed.slice(i + 1).trim();
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnv();

const base = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3231";
const secret = process.env.CRON_SECRET || "streampick-sync-2026";

console.log(`Sincronizando catálogo via ${base}/api/cron/sync ...`);

const res = await fetch(`${base}/api/cron/sync`, {
  method: "POST",
  headers: { Authorization: `Bearer ${secret}` },
});

const body = await res.json().catch(() => ({}));

if (!res.ok) {
  console.error("❌ Erro no sync:", body.error ?? res.statusText);
  if (String(body.error).includes("SERVICE_ROLE")) {
    console.log("\nFalta SUPABASE_SERVICE_ROLE_KEY no .env.local");
    console.log("Supabase → Settings → API → service_role (secret)");
  }
  process.exit(1);
}

console.log("✅", body.message ?? "Sync concluído!");
console.log(`   Novos: ${body.added ?? 0} | Atualizados: ${body.updated ?? 0}`);
