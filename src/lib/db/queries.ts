import type { MediaDetails, MediaItem, MediaType, WatchProvider } from "../types";
import { getSupabase, isDbConfigured } from "../supabase";
import { FALLBACK_CATALOG } from "@/data/fallback-catalog";
import { getMoodGenres, scoreByTaste } from "../genres";
import { genresFromLikedIds } from "../quiz-titles";

const PER_PAGE = 12;

export interface DiscoverOptions {
  genres?: string[];
  favoriteGenres?: string[];
  likedTitleIds?: number[];
  mood?: string;
  /** Modo surpresa: pool maior, sem ordenar por gosto */
  surprise?: boolean;
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function dedupeById(items: MediaItem[]): MediaItem[] {
  const seen = new Set<number>();
  return items.filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}

interface DbTitle {
  id: number;
  title: string;
  overview: string;
  poster_url: string | null;
  backdrop_url: string | null;
  vote_average: number;
  release_date: string;
  media_type: MediaType;
  genres: string[];
  runtime: number | null;
  seasons: number | null;
  title_providers?: { provider_id: number; providers: { id: number; name: string; color: string } }[];
}

import { resolvePosterUrl } from "@/data/posters";

function mapItem(row: DbTitle): MediaItem {
  return {
    id: row.id,
    title: row.title,
    overview: row.overview ?? "",
    posterPath: resolvePosterUrl(row.id, row.poster_url),
    backdropPath: row.backdrop_url,
    voteAverage: row.vote_average ?? 0,
    releaseDate: row.release_date ?? "",
    mediaType: row.media_type,
    genreIds: [],
  };
}

function mapProviders(row: DbTitle): WatchProvider[] {
  return (row.title_providers ?? []).map((tp) => ({
    id: tp.providers.id,
    name: tp.providers.name,
    logoPath: "",
  }));
}

function mapDetails(row: DbTitle): MediaDetails {
  return {
    ...mapItem(row),
    genres: (row.genres ?? []).map((name, i) => ({ id: i, name })),
    providers: mapProviders(row),
    runtime: row.runtime ?? undefined,
    numberOfSeasons: row.seasons ?? undefined,
  };
}

function matchesGenres(titleGenres: string[], filterGenres?: string[]) {
  if (!filterGenres?.length) return true;
  return titleGenres.some((g) => filterGenres.includes(g));
}

function filterAndSortFallback(
  mediaType: MediaType,
  providerIds: number[],
  options: DiscoverOptions
) {
  const moodGenres = options.mood ? getMoodGenres(options.mood) : [];
  const likedGenres = genresFromLikedIds(
    options.likedTitleIds ?? [],
    FALLBACK_CATALOG.titles.map((t) => ({ id: t.id, genres: t.genres }))
  );
  const mapped = FALLBACK_CATALOG.titles
    .filter(
      (t) =>
        t.media_type === mediaType &&
        (!providerIds.length || t.provider_ids.some((id) => providerIds.includes(id))) &&
        matchesGenres(t.genres, options.genres)
    )
    .map((t) => ({
      row: t,
      score: scoreByTaste(t.genres, options.favoriteGenres ?? [], moodGenres, t.vote_average, likedGenres),
    }));

  if (options.surprise) {
    return shuffleArray(mapped.map((x) => x.row));
  }

  return mapped.sort((a, b) => b.score - a.score).map((x) => x.row);
}

function fallbackDiscover(
  mediaType: MediaType,
  providerIds: number[],
  page: number,
  options: DiscoverOptions = {}
) {
  const sorted = filterAndSortFallback(mediaType, providerIds, options);
  const totalPages = Math.max(1, Math.ceil(sorted.length / PER_PAGE));
  const start = (page - 1) * PER_PAGE;
  return {
    items: sorted.slice(start, start + PER_PAGE).map((t) => mapItem(t as DbTitle)),
    totalPages,
  };
}

export async function discoverTitles(
  mediaType: MediaType,
  providerIds: number[],
  page: number,
  options: DiscoverOptions = {}
): Promise<{ items: MediaItem[]; totalPages: number }> {
  if (!isDbConfigured()) {
    return fallbackDiscover(mediaType, providerIds, page, options);
  }

  try {
    const db = getSupabase();
    let query = db
      .from("titles")
      .select("id, title, overview, poster_url, backdrop_url, vote_average, release_date, media_type, genres", {
        count: "exact",
      })
      .eq("media_type", mediaType);

    if (providerIds.length) {
      const { data: links, error: linkError } = await db
        .from("title_providers")
        .select("title_id")
        .in("provider_id", providerIds);
      if (linkError) throw linkError;
      const ids = [...new Set((links ?? []).map((l) => l.title_id))];
      if (!ids.length) return { items: [], totalPages: 0 };
      query = query.in("id", ids);
    }

    const { data, error } = await query;
    if (error) throw error;

    const moodGenres = options.mood ? getMoodGenres(options.mood) : [];
    const likedGenres = genresFromLikedIds(
      options.likedTitleIds ?? [],
      (data ?? []).map((r) => ({ id: r.id, genres: (r as DbTitle).genres ?? [] }))
    );
    let rows = (data ?? []) as DbTitle[];
    if (options.genres?.length) {
      rows = rows.filter((r) => matchesGenres(r.genres ?? [], options.genres));
    }
    if (!options.surprise) {
      rows.sort(
        (a, b) =>
          scoreByTaste(b.genres ?? [], options.favoriteGenres ?? [], moodGenres, b.vote_average, likedGenres) -
          scoreByTaste(a.genres ?? [], options.favoriteGenres ?? [], moodGenres, a.vote_average, likedGenres)
      );
    } else {
      rows = shuffleArray(rows);
    }

    const totalPages = Math.max(1, Math.ceil(rows.length / PER_PAGE));
    const start = (page - 1) * PER_PAGE;
    return {
      items: rows.slice(start, start + PER_PAGE).map((r) => mapItem(r)),
      totalPages,
    };
  } catch {
    return fallbackDiscover(mediaType, providerIds, page, options);
  }
}

export async function getAllMatchingTitles(
  mediaType: MediaType,
  providerIds: number[],
  options: DiscoverOptions = {}
): Promise<MediaItem[]> {
  const first = await discoverTitles(mediaType, providerIds, 1, options);
  const all: MediaItem[] = [];
  for (let p = 1; p <= first.totalPages; p++) {
    const { items } = await discoverTitles(mediaType, providerIds, p, options);
    all.push(...items);
  }
  return dedupeById(all);
}

export async function getRandomTitle(
  mediaType: MediaType,
  providerIds: number[],
  excludeIds: number[],
  options: DiscoverOptions = {}
): Promise<MediaItem | null> {
  const poolOptions: DiscoverOptions = { ...options, surprise: true };
  const all = await getAllMatchingTitles(mediaType, providerIds, poolOptions);
  const exclude = new Set(excludeIds);

  let available = all.filter((i) => !exclude.has(i.id));

  if (!available.length && all.length > 1) {
    const last = excludeIds[0];
    available = all.filter((i) => i.id !== last);
  }
  if (!available.length && all.length) {
    available = all;
  }
  if (!available.length) return null;

  return shuffleArray(available)[0];
}

export async function searchTitles(query: string): Promise<MediaItem[]> {
  const q = query.trim();
  if (!q) return [];

  if (!isDbConfigured()) {
    const lower = q.toLowerCase();
    return FALLBACK_CATALOG.titles
      .filter(
        (t) =>
          t.title.toLowerCase().includes(lower) ||
          t.overview.toLowerCase().includes(lower)
      )
      .map((t) => mapItem(t as DbTitle));
  }

  try {
    const db = getSupabase();
    const { data, error } = await db
      .from("titles")
      .select("id, title, overview, poster_url, backdrop_url, vote_average, release_date, media_type, genres")
      .or(`title.ilike.%${q}%,overview.ilike.%${q}%`)
      .order("vote_average", { ascending: false })
      .limit(30);

    if (error) throw error;
    return (data ?? []).map((r) => mapItem(r as DbTitle));
  } catch {
    const lower = q.toLowerCase();
    return FALLBACK_CATALOG.titles
      .filter(
        (t) =>
          t.title.toLowerCase().includes(lower) ||
          t.overview.toLowerCase().includes(lower)
      )
      .map((t) => mapItem(t as DbTitle));
  }
}

export async function getTitleById(id: number, mediaType: MediaType): Promise<MediaDetails | null> {
  if (!isDbConfigured()) {
    const row = FALLBACK_CATALOG.titles.find((t) => t.id === id && t.media_type === mediaType);
    if (!row) return null;
    const providers = FALLBACK_CATALOG.providers.filter((p) => row.provider_ids.includes(p.id));
    return {
      ...mapItem(row as DbTitle),
      genres: row.genres.map((name, i) => ({ id: i, name })),
      providers: providers.map((p) => ({ id: p.id, name: p.name, logoPath: "" })),
      runtime: row.runtime ?? undefined,
      numberOfSeasons: row.seasons ?? undefined,
    };
  }

  try {
    const db = getSupabase();
    const { data, error } = await db
      .from("titles")
      .select(
        `id, title, overview, poster_url, backdrop_url, vote_average, release_date, media_type, genres, runtime, seasons,
         title_providers(provider_id, providers(id, name, color))`
      )
      .eq("id", id)
      .eq("media_type", mediaType)
      .single();

    if (error || !data) throw error ?? new Error("not found");
    return mapDetails(data as unknown as DbTitle);
  } catch {
    const row = FALLBACK_CATALOG.titles.find((t) => t.id === id && t.media_type === mediaType);
    if (!row) return null;
    const providers = FALLBACK_CATALOG.providers.filter((p) => row.provider_ids.includes(p.id));
    return {
      ...mapItem(row as DbTitle),
      genres: row.genres.map((name, i) => ({ id: i, name })),
      providers: providers.map((p) => ({ id: p.id, name: p.name, logoPath: "" })),
      runtime: row.runtime ?? undefined,
      numberOfSeasons: row.seasons ?? undefined,
    };
  }
}

