import type { MediaType } from "./types";

const KEY = "tiao-filmes-surprise-recent";
const MAX = 30;

interface Entry {
  mediaType: MediaType;
  mediaId: number;
  at: string;
}

function read(): Entry[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]") as Entry[];
  } catch {
    return [];
  }
}

function write(entries: Entry[]) {
  localStorage.setItem(KEY, JSON.stringify(entries.slice(0, MAX * 2)));
}

export function getRecentSurpriseIds(mediaType: MediaType): number[] {
  return read()
    .filter((e) => e.mediaType === mediaType)
    .slice(0, MAX)
    .map((e) => e.mediaId);
}

export function addRecentSurprise(mediaType: MediaType, mediaId: number) {
  const entries = read().filter((e) => !(e.mediaType === mediaType && e.mediaId === mediaId));
  entries.unshift({ mediaType, mediaId, at: new Date().toISOString() });
  write(entries);
}

export function clearRecentSurprises(mediaType?: MediaType) {
  if (!mediaType) {
    localStorage.removeItem(KEY);
    return;
  }
  write(read().filter((e) => e.mediaType !== mediaType));
}
