import type { MediaDetails, MediaItem, MediaType } from "./types";

const API =
  typeof window !== "undefined"
    ? ""
    : process.env.NEXT_PUBLIC_APP_URL?.startsWith("http")
      ? process.env.NEXT_PUBLIC_APP_URL
      : process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : "http://localhost:3231";

async function apiFetch<T>(path: string): Promise<T> {
  const res = await fetch(`${API}${path}`, { cache: "no-store" });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as { error?: string }).error ?? `Erro (${res.status})`);
  }
  return res.json();
}

export interface DiscoverOptions {
  providers?: number[];
  page?: number;
  genres?: string[];
  favoriteGenres?: string[];
  likedTitleIds?: number[];
  mood?: string;
}

export async function discover(
  mediaType: MediaType,
  options: DiscoverOptions = {}
): Promise<{ items: MediaItem[]; totalPages: number }> {
  const params = new URLSearchParams({
    type: mediaType,
    page: String(options.page ?? 1),
  });
  if (options.providers?.length) params.set("providers", options.providers.join(","));
  if (options.genres?.length) params.set("genres", options.genres.join(","));
  if (options.favoriteGenres?.length) params.set("taste", options.favoriteGenres.join(","));
  if (options.likedTitleIds?.length) params.set("liked", options.likedTitleIds.join(","));
  if (options.mood) params.set("mood", options.mood);
  return apiFetch(`/api/discover?${params}`);
}

export async function searchMulti(query: string): Promise<MediaItem[]> {
  const params = new URLSearchParams({ q: query });
  const data = await apiFetch<{ results: MediaItem[] }>(`/api/search?${params}`);
  return data.results;
}

export async function getDetails(id: number, mediaType: MediaType): Promise<MediaDetails> {
  const params = new URLSearchParams({ type: mediaType });
  const data = await apiFetch<MediaDetails | null>(`/api/titles/${id}?${params}`);
  if (!data) throw new Error("NOT_FOUND");
  return data;
}

export async function getRandomSuggestion(
  mediaType: MediaType,
  providers: number[],
  excludeIds: number[],
  options: { genres?: string[]; favoriteGenres?: string[]; likedTitleIds?: number[]; mood?: string } = {}
): Promise<MediaItem | null> {
  const params = new URLSearchParams({
    type: mediaType,
    providers: providers.join(","),
    exclude: excludeIds.join(","),
  });
  if (options.genres?.length) params.set("genres", options.genres.join(","));
  if (options.favoriteGenres?.length) params.set("taste", options.favoriteGenres.join(","));
  if (options.likedTitleIds?.length) params.set("liked", options.likedTitleIds.join(","));
  if (options.mood) params.set("mood", options.mood);
  const data = await apiFetch<{ item: MediaItem | null }>(`/api/surprise?${params}`);
  return data.item;
}
