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

const wmKey = process.env.WATCHMODE_API_KEY;
const tmdbKey = process.env.TMDB_API_KEY;

function tmdbImageUrl(path, size = "w500") {
  return `https://image.tmdb.org/t/p/${size}${path.startsWith("/") ? path : `/${path}`}`;
}

async function fetchPtFromTmdb(tmdbId, type) {
  if (!tmdbKey) return null;
  const res = await fetch(
    `https://api.themoviedb.org/3/${type}/${tmdbId}/images?api_key=${tmdbKey}&include_image_language=pt,null,en`
  );
  if (!res.ok) return null;
  const data = await res.json();
  const posters = data.posters ?? [];
  const pt =
    posters.find((p) => p.iso_639_1 === "pt") ??
    posters.find((p) => !p.iso_639_1) ??
    posters[0];
  if (pt?.file_path) return tmdbImageUrl(pt.file_path);

  const detail = await fetch(
    `https://api.themoviedb.org/3/${type}/${tmdbId}?api_key=${tmdbKey}&language=pt-BR`
  ).then((r) => r.json());
  return detail.poster_path ? tmdbImageUrl(detail.poster_path) : null;
}

async function fetchFromWatchmode(searchTerms, year) {
  if (!wmKey) return null;
  for (const term of searchTerms) {
    const res = await fetch(
      `https://api.watchmode.com/v1/search/?search_field=name&search_value=${encodeURIComponent(term)}&types=movie,tv_series&apiKey=${wmKey}`
    );
    const data = await res.json();
    const results = data.title_results ?? [];
    const match =
      results.find((r) => String(r.year) === String(year)) ??
      results.find((r) => term.length > 3 && r.name.toLowerCase().includes(term.split(" ")[0].toLowerCase())) ??
      results[0];
    if (!match) continue;

    const detail = await fetch(
      `https://api.watchmode.com/v1/title/${match.id}/details/?apiKey=${wmKey}`
    ).then((r) => r.json());

    if (detail.tmdb_id && detail.tmdb_type && tmdbKey) {
      const type = detail.tmdb_type === "movie" ? "movie" : "tv";
      const pt = await fetchPtFromTmdb(detail.tmdb_id, type);
      if (pt) return pt;
    }
    if (detail.poster) return detail.poster.replace("/w342/", "/w500/");
  }
  return null;
}

// TMDB ids + busca em português
const LOOKUP = {
  1: { tmdbId: 1396, type: "tv", search: ["Breaking Bad"] },
  2: { tmdbId: 66732, type: "tv", search: ["Stranger Things"] },
  3: { tmdbId: 238, type: "movie", search: ["O Poderoso Chefão", "The Godfather"] },
  4: { tmdbId: 157336, type: "movie", search: ["Interestelar", "Interstellar"] },
  5: { tmdbId: 1399, type: "tv", search: ["Game of Thrones"] },
  6: { tmdbId: 299534, type: "movie", search: ["Vingadores: Ultimato", "Avengers Endgame"] },
  7: { tmdbId: 71446, type: "tv", search: ["La Casa de Papel"] },
  8: { tmdbId: 598, type: "movie", search: ["Cidade de Deus"] },
  9: { tmdbId: 93405, type: "tv", search: ["Round 6", "Squid Game"] },
  10: { tmdbId: 7347, type: "movie", search: ["Tropa de Elite"] },
  11: { tmdbId: 100088, type: "tv", search: ["The Last of Us"] },
  12: { tmdbId: 872585, type: "movie", search: ["Oppenheimer"] },
  13: { tmdbId: 119051, type: "tv", search: ["Wednesday", "Wandinha"] },
  14: { tmdbId: 94605, type: "tv", search: ["Arcane"] },
  15: { tmdbId: 567, type: "movie", search: ["Central do Brasil"] },
  16: { tmdbId: 603, type: "movie", search: ["Matrix"] },
  17: { tmdbId: 14257, type: "movie", search: ["O Auto da Compadecida"] },
  18: { tmdbId: 496243, type: "movie", search: ["Parasita", "Parasite"] },
  19: { tmdbId: 2316, type: "tv", search: ["The Office"] },
  20: { tmdbId: 693134, type: "movie", search: ["Duna: Parte Dois", "Dune Part Two"] },
  21: { tmdbId: 76479, type: "tv", search: ["The Boys"] },
  22: { tmdbId: 98, type: "movie", search: ["Gladiador", "Gladiator"] },
  23: { tmdbId: 42009, type: "tv", search: ["Black Mirror"] },
  24: { tmdbId: 361743, type: "movie", search: ["Top Gun: Maverick"] },
  25: { tmdbId: 91239, type: "tv", search: ["Bridgerton"] },
  26: { tmdbId: 694, type: "movie", search: ["O Iluminado", "The Shining"] },
  27: { tmdbId: 84958, type: "tv", search: ["Loki"] },
  28: { tmdbId: 550, type: "movie", search: ["Clube da Luta", "Fight Club"] },
  29: { tmdbId: 60574, type: "tv", search: ["Peaky Blinders"] },
  30: { tmdbId: 634649, type: "movie", search: ["Homem-Aranha: Sem Volta para Casa", "Spider-Man No Way Home"] },
  31: { tmdbId: 70523, type: "tv", search: ["Dark"] },
  32: { tmdbId: 680, type: "movie", search: ["Pulp Fiction"] },
  33: { tmdbId: 72108, type: "tv", search: ["Fleabag"] },
  34: { tmdbId: 414906, type: "movie", search: ["Batman", "The Batman"] },
  35: { tmdbId: 71912, type: "tv", search: ["The Witcher"] },
  36: { tmdbId: 597, type: "movie", search: ["Titanic"] },
  37: { tmdbId: 77169, type: "tv", search: ["Chernobyl"] },
  38: { tmdbId: 76341, type: "movie", search: ["Mad Max: Estrada da Fúria", "Mad Max Fury Road"] },
  39: { tmdbId: 82856, type: "tv", search: ["The Mandalorian"] },
  40: { tmdbId: 346698, type: "movie", search: ["Barbie"] },
  41: { tmdbId: 61303, type: "tv", search: ["Succession"] },
  42: { tmdbId: 19995, type: "movie", search: ["Avatar"] },
  43: { tmdbId: 63351, type: "tv", search: ["Narcos"] },
  44: { tmdbId: 281957, type: "movie", search: ["O Regresso", "The Revenant"] },
  45: { tmdbId: 60625, type: "tv", search: ["Rick and Morty", "Rick e Morty"] },
  46: { tmdbId: 126308, type: "tv", search: ["Shogun"] },
  47: { tmdbId: 438631, type: "movie", search: ["Duna", "Dune"] },
  48: { tmdbId: 807, type: "movie", search: ["Se7en", "Seven"] },
  49: { tmdbId: 1668, type: "tv", search: ["Friends"] },
  50: { tmdbId: 120, type: "movie", search: ["O Senhor dos Anéis", "The Lord of the Rings"] },
  51: { tmdbId: 94997, type: "tv", search: ["House of the Dragon", "A Casa do Dragão"] },
  52: { tmdbId: 475557, type: "movie", search: ["Coringa", "Joker"] },
  53: { tmdbId: 95305, type: "tv", search: ["Severance", "Ruptura"] },
  54: { tmdbId: 27205, type: "movie", search: ["A Origem", "Inception"] },
  55: { tmdbId: 77156, type: "tv", search: ["Euphoria"] },
  56: { tmdbId: 493007, type: "movie", search: ["Hereditário", "Hereditary"] },
  57: { tmdbId: 653346, type: "movie", search: ["Planeta dos Macacos", "Kingdom of the Planet of the Apes"] },
  58: { tmdbId: 60060, type: "tv", search: ["Better Call Saul"] },
  59: { tmdbId: 187292, type: "movie", search: ["Minha Mãe é uma Peça"] },
  60: { tmdbId: 36173, type: "tv", search: ["Planet Earth II", "Planeta Terra II"] },
};

const catalogPath = resolve(process.cwd(), "src/data/fallback-catalog.ts");
const catalogSrc = readFileSync(catalogPath, "utf8");
const titles = [...catalogSrc.matchAll(/id: (\d+), title: "([^"]+)"[^}]+release_date: "(\d{4})"/g)].map((m) => ({
  id: Number(m[1]),
  title: m[2],
  year: m[3],
}));

const posters = {};

for (const t of titles) {
  const ref = LOOKUP[t.id];
  process.stdout.write(`${t.id}. ${t.title}... `);

  let url = null;
  if (ref && tmdbKey) {
    url = await fetchPtFromTmdb(ref.tmdbId, ref.type);
  }
  if (!url && ref) {
    url = await fetchFromWatchmode(ref.search, t.year);
  }
  if (!url) {
    url = await fetchFromWatchmode([t.title], t.year);
  }

  posters[t.id] = url;
  console.log(url ? "OK" : "sem pôster");
  await new Promise((r) => setTimeout(r, 300));
}

const lines = Object.entries(posters)
  .filter(([, url]) => url)
  .map(([id, url]) => `  ${id}: "${url}",`)
  .join("\n");

const out = `/** Pôsteres — prioridade português (BR). Gerado por scripts/generate-posters.mjs */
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
console.log(`\n✅ ${Object.values(posters).filter(Boolean).length}/60 pôsteres`);
if (!tmdbKey) {
  console.log("\n💡 Para capas com texto em português, adicione TMDB_API_KEY (grátis):");
  console.log("   https://www.themoviedb.org/settings/api");
}
