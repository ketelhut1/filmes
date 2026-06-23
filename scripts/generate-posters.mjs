import { readFileSync, writeFileSync, existsSync } from "fs";
import { resolve } from "path";

function loadEnv() {
  const path = resolve(process.cwd(), ".env.local");
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, "utf8").split("\n")) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const i = t.indexOf("=");
    if (i === -1) continue;
    if (!process.env[t.slice(0, i).trim()]) process.env[t.slice(0, i).trim()] = t.slice(i + 1).trim();
  }
}

loadEnv();

const key = process.env.WATCHMODE_API_KEY;
if (!key) {
  console.error("WATCHMODE_API_KEY necessária no .env.local");
  process.exit(1);
}

const catalogPath = resolve(process.cwd(), "src/data/fallback-catalog.ts");
const catalogSrc = readFileSync(catalogPath, "utf8");
const titles = [...catalogSrc.matchAll(/id: (\d+), title: "([^"]+)"[^}]+release_date: "(\d{4})"/g)].map((m) => ({
  id: Number(m[1]),
  title: m[2],
  year: m[3],
}));

async function searchTitle(title, year) {
  const q = encodeURIComponent(title);
  const res = await fetch(
    `https://api.watchmode.com/v1/search/?search_field=name&search_value=${q}&types=movie,tv_series&apiKey=${key}`
  );
  const data = await res.json();
  const results = data.title_results ?? [];
  const match =
    results.find((r) => String(r.year) === year && r.name.toLowerCase().includes(title.split(" ")[0].toLowerCase())) ??
    results[0];
  if (!match) return null;

  const detail = await fetch(`https://api.watchmode.com/v1/title/${match.id}/details/?apiKey=${key}`).then((r) =>
    r.json()
  );
  return detail.poster?.replace("/w342/", "/w500/") ?? detail.poster ?? null;
}

const posters = {};
for (const t of titles) {
  process.stdout.write(`Buscando ${t.id}. ${t.title}... `);
  try {
    const url = await searchTitle(t.title, t.year);
    posters[t.id] = url;
    console.log(url ? "OK" : "sem pôster");
  } catch {
    console.log("erro");
    posters[t.id] = null;
  }
  await new Promise((r) => setTimeout(r, 250));
}

const lines = Object.entries(posters)
  .filter(([, url]) => url)
  .map(([id, url]) => `  ${id}: "${url}",`)
  .join("\n");

const out = `/** Gerado por scripts/generate-posters.mjs — não editar manualmente */
export const POSTER_URLS: Record<number, string> = {
${lines}
};

export function tmdbPosterUrl(path: string | null | undefined, size = "w500"): string | null {
  if (!path) return null;
  if (path.startsWith("http")) return path.replace("/w342/", \`/\${size}/\`).replace("/w500/", \`/\${size}/\`);
  return \`https://image.tmdb.org/t/p/\${size}\${path.startsWith("/") ? path : \`/\${path}\`}\`;
}

export function resolvePosterUrl(id: number, posterUrl: string | null | undefined): string | null {
  const direct = tmdbPosterUrl(posterUrl);
  if (direct) return direct;
  return POSTER_URLS[id] ?? null;
}
`;

writeFileSync(resolve(process.cwd(), "src/data/posters.ts"), out);
console.log(`\n✅ ${Object.values(posters).filter(Boolean).length} pôsteres salvos em src/data/posters.ts`);
