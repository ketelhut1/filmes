#!/usr/bin/env node
/**
 * Publica o Tião Filmes na Vercel.
 * Requisitos: conta em vercel.com e `npx vercel login` feito uma vez.
 *
 * Uso: npm run deploy
 */
import { spawnSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const envPath = resolve(root, ".env.local");

function loadEnv() {
  if (!existsSync(envPath)) return {};
  const lines = readFileSync(envPath, "utf8").split("\n");
  const env = {};
  for (const line of lines) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const i = t.indexOf("=");
    if (i === -1) continue;
    env[t.slice(0, i).trim()] = t.slice(i + 1).trim();
  }
  return env;
}

const local = loadEnv();
const keys = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
  "WATCHMODE_API_KEY",
  "CRON_SECRET",
];

console.log("Publicando Tião Filmes na Vercel...\n");

const args = ["vercel", "--prod", "--yes"];
const result = spawnSync("npx", args, {
  cwd: root,
  stdio: "inherit",
  shell: true,
  env: { ...process.env, ...local },
});

if (result.status !== 0) {
  console.log("\n--- Se falhou, faça manualmente ---");
  console.log("1. npx vercel login");
  console.log("2. npx vercel --prod");
  console.log("3. Configure as variáveis em vercel.com → Settings → Environment Variables:");
  keys.forEach((k) => console.log(`   - ${k}`));
  process.exit(result.status ?? 1);
}

console.log("\nDeploy concluído! Abra a URL mostrada acima no celular (funciona em qualquer rede).");
