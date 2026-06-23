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

const key = process.env.WATCHMODE_API_KEY;

if (!key) {
  console.error("❌ WATCHMODE_API_KEY não está no .env.local");
  console.log("\nComo obter:");
  console.log("1. Acesse https://api.watchmode.com/");
  console.log("2. Faça login na sua conta");
  console.log("3. Copie sua API Key");
  console.log('4. Cole no .env.local: WATCHMODE_API_KEY=sua_chave');
  process.exit(1);
}

const res = await fetch(`https://api.watchmode.com/v1/sources/?apiKey=${key}`);
const data = await res.json();

if (!res.ok) {
  console.error("❌ Watchmode retornou erro:", data);
  process.exit(1);
}

const sources = Array.isArray(data) ? data : data.sources ?? [];
const streaming = sources.filter((s) => s.type === "sub" || s.type === "free").slice(0, 15);

console.log("✅ Watchmode conectado!");
console.log(`   ${sources.length} fontes encontradas`);
console.log("\nStreamings (exemplos):");
for (const s of streaming) {
  console.log(`   - ${s.name} (id: ${s.id})`);
}

console.log("\nPróximo passo: configure SUPABASE_SERVICE_ROLE_KEY e rode:");
console.log("   npm run sync");
