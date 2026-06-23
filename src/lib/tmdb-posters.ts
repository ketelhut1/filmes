import { TITLE_LOOKUP, tmdbImageUrl } from "@/data/title-search";

interface TmdbPoster {
  file_path: string;
  iso_639_1: string | null;
}

/** Busca pôster em português (Brasil) via TMDB */
export async function fetchPortuguesePoster(
  tmdbId: number,
  type: "movie" | "tv"
): Promise<string | null> {
  const key = process.env.TMDB_API_KEY;
  if (!key) return null;

  const res = await fetch(
    `https://api.themoviedb.org/3/${type}/${tmdbId}/images?api_key=${key}&include_image_language=pt,null,en`,
    { next: { revalidate: 86400 } }
  );
  if (!res.ok) return null;

  const data = (await res.json()) as { posters?: TmdbPoster[] };
  const posters = data.posters ?? [];
  const pt =
    posters.find((p) => p.iso_639_1 === "pt") ??
    posters.find((p) => !p.iso_639_1) ??
    posters[0];

  if (pt?.file_path) return tmdbImageUrl(pt.file_path);

  const detail = await fetch(
    `https://api.themoviedb.org/3/${type}/${tmdbId}?api_key=${key}&language=pt-BR`,
    { next: { revalidate: 86400 } }
  );
  if (!detail.ok) return null;

  const info = (await detail.json()) as { poster_path?: string | null };
  return info.poster_path ? tmdbImageUrl(info.poster_path) : null;
}

export async function fetchCatalogPoster(catalogId: number): Promise<string | null> {
  const ref = TITLE_LOOKUP[catalogId];
  if (!ref) return null;
  return fetchPortuguesePoster(ref.tmdbId, ref.type);
}
