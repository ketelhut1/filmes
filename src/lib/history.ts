import type { MediaType, UserPreferences, WatchHistoryEntry } from "./types";

const HISTORY_KEY = "streampick-history";
const PREFS_KEY = "streampick-preferences";

function safeParse<T>(value: string | null, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function getHistory(): WatchHistoryEntry[] {
  if (typeof window === "undefined") return [];
  return safeParse<WatchHistoryEntry[]>(localStorage.getItem(HISTORY_KEY), []);
}

export function saveHistory(entries: WatchHistoryEntry[]) {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(entries));
}

export function addToHistory(entry: Omit<WatchHistoryEntry, "id" | "watchedAt"> & { watchedAt?: string }) {
  const history = getHistory();
  const existing = history.findIndex(
    (h) => h.mediaId === entry.mediaId && h.mediaType === entry.mediaType
  );

  const newEntry: WatchHistoryEntry = {
    ...entry,
    id: existing >= 0 ? history[existing].id : crypto.randomUUID(),
    watchedAt: entry.watchedAt ?? new Date().toISOString(),
  };

  if (existing >= 0) {
    history[existing] = newEntry;
  } else {
    history.unshift(newEntry);
  }

  saveHistory(history);
  return newEntry;
}

export function removeFromHistory(id: string) {
  saveHistory(getHistory().filter((h) => h.id !== id));
}

export function isWatched(mediaId: number, mediaType: MediaType): boolean {
  return getHistory().some((h) => h.mediaId === mediaId && h.mediaType === mediaType);
}

export function getWatchedIds(mediaType?: MediaType): number[] {
  return getHistory()
    .filter((h) => !mediaType || h.mediaType === mediaType)
    .map((h) => h.mediaId);
}

export function getPreferences(): UserPreferences {
  const defaults: UserPreferences = {
    selectedProviders: [1, 2, 3, 4],
    region: "BR",
    favoriteGenres: [],
    likedTitleIds: [],
    mood: "",
    quizCompleted: false,
  };
  if (typeof window === "undefined") return defaults;
  const stored = safeParse<Partial<UserPreferences>>(localStorage.getItem(PREFS_KEY), {});
  return { ...defaults, ...stored, likedTitleIds: stored.likedTitleIds ?? [] };
}

export function savePreferences(prefs: UserPreferences) {
  localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
}
