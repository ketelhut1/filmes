import { getSupabaseAdmin } from "@/lib/supabase";

const WATCHMODE_BASE = "https://api.watchmode.com/v1";

const PROVIDER_MAP: Record<string, string> = {
  netflix: "netflix",
  "netflix ": "netflix",
  "amazon prime": "prime",
  "prime video": "prime",
  "amazon video": "prime",
  "hbo max": "max",
  max: "max",
  "disney+": "disney",
  "disney plus": "disney",
  "apple tv+": "apple",
  "apple tv plus": "apple",
  "paramount+": "paramount",
  "paramount plus": "paramount",
  globoplay: "globoplay",
  "star+": "star",
  "star plus": "star",
};

interface WatchmodeSource {
  id: number;
  name: string;
  type: string;
}

interface WatchmodeTitle {
  id: number;
  title: string;
  year?: number;
  type: string;
  plot_overview?: string;
  poster?: string;
  backdrop?: string;
  user_rating?: number;
  genre_names?: string[];
}

async function wmFetch<T>(path: string): Promise<T> {
  const key = process.env.WATCHMODE_API_KEY;
  if (!key) throw new Error("WATCHMODE_API_KEY não configurada");

  const sep = path.includes("?") ? "&" : "?";
  const res = await fetch(`${WATCHMODE_BASE}${path}${sep}apiKey=${key}`);
  if (!res.ok) throw new Error(`Watchmode erro ${res.status}`);
  return res.json();
}

function mapMediaType(type: string): "movie" | "tv" | null {
  if (type === "movie") return "movie";
  if (type === "tv_series" || type === "tv_miniseries") return "tv";
  return null;
}

export async function syncCatalog(): Promise<{
  added: number;
  updated: number;
  message: string;
}> {
  const db = getSupabaseAdmin();

  const { data: providers } = await db.from("providers").select("id, slug, watchmode_source_id");
  if (!providers?.length) throw new Error("Nenhum provider no banco");

  const slugToId = Object.fromEntries(providers.map((p) => [p.slug, p.id]));

  const sources = await wmFetch<WatchmodeSource[]>("/sources/");
  const brSources = sources.filter((s) => s.type === "sub" || s.type === "free");

  const sourceToProvider: Record<number, number> = {};
  for (const source of brSources) {
    const slug = PROVIDER_MAP[source.name.toLowerCase()];
    if (slug && slugToId[slug]) {
      sourceToProvider[source.id] = slugToId[slug];
      await db.from("providers").update({ watchmode_source_id: source.id }).eq("slug", slug);
    }
  }

  let added = 0;
  let updated = 0;
  const maxPages = Number(process.env.SYNC_MAX_PAGES ?? "10");

  for (const [sourceId, providerId] of Object.entries(sourceToProvider)) {
    for (let page = 1; page <= maxPages; page++) {
      const data = await wmFetch<{ titles: WatchmodeTitle[]; page: number; total_pages: number }>(
        `/list-titles/?source_ids=${sourceId}&page=${page}&limit=100`
      );

      for (const item of data.titles ?? []) {
        const mediaType = mapMediaType(item.type);
        if (!mediaType) continue;

        const { data: existing } = await db
          .from("titles")
          .select("id")
          .eq("watchmode_id", item.id)
          .maybeSingle();

        const row = {
          watchmode_id: item.id,
          title: item.title,
          overview: item.plot_overview ?? "",
          poster_url: item.poster ?? null,
          backdrop_url: item.backdrop ?? null,
          vote_average: item.user_rating ?? 0,
          release_date: item.year ? String(item.year) : "",
          media_type: mediaType,
          genres: item.genre_names ?? [],
          updated_at: new Date().toISOString(),
        };

        let titleId: number;

        if (existing) {
          await db.from("titles").update(row).eq("id", existing.id);
          titleId = existing.id;
          updated++;
        } else {
          const { data: inserted, error } = await db.from("titles").insert(row).select("id").single();
          if (error || !inserted) continue;
          titleId = inserted.id;
          added++;
        }

        await db.from("title_providers").upsert(
          { title_id: titleId, provider_id: providerId },
          { onConflict: "title_id,provider_id" }
        );
      }

      if (page >= (data.total_pages ?? 1)) break;
      await new Promise((r) => setTimeout(r, 300));
    }
  }

  return {
    added,
    updated,
    message: `Sync concluído: ${added} novos, ${updated} atualizados`,
  };
}
