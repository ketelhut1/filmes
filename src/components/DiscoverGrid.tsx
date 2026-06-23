"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { discover } from "@/lib/media";
import type { MediaItem, MediaType } from "@/lib/types";
import { MediaCard } from "./MediaCard";
import { GenreFilter } from "./GenreFilter";
import { useApp } from "@/contexts/AppContext";

interface DiscoverGridProps {
  mediaType: MediaType;
  title: string;
  hideWatched?: boolean;
}

export function DiscoverGrid({ mediaType, title, hideWatched = true }: DiscoverGridProps) {
  const { preferences, history } = useApp();
  const [items, setItems] = useState<MediaItem[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [genres, setGenres] = useState<string[]>([]);

  const load = useCallback(async () => {
    if (!preferences.selectedProviders.length) {
      setItems([]);
      setLoading(false);
      return;
    }

    const watchedIds = new Set(
      history.filter((h) => h.mediaType === mediaType).map((h) => h.mediaId)
    );

    setLoading(true);
    try {
      const data = await discover(mediaType, {
        providers: preferences.selectedProviders,
        page,
        genres: genres.length ? genres : undefined,
        favoriteGenres: preferences.quizCompleted ? preferences.favoriteGenres : undefined,
        likedTitleIds: preferences.quizCompleted ? preferences.likedTitleIds : undefined,
        mood: preferences.mood || undefined,
      });
      setTotalPages(data.totalPages);
      let visible = hideWatched ? data.items.filter((i) => !watchedIds.has(i.id)) : data.items;
      if (hideWatched && visible.length < 6 && data.items.length > visible.length) {
        visible = data.items;
      }
      setItems(visible);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [mediaType, preferences, page, hideWatched, history, genres]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    setPage(1);
  }, [genres, mediaType]);

  if (!preferences.selectedProviders.length) {
    return (
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-white">{title}</h2>
        <p className="rounded-xl border border-dashed border-white/10 p-8 text-center text-sm text-zinc-500">
          Selecione pelo menos um streaming.
        </p>
      </section>
    );
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">{title}</h2>
          {preferences.quizCompleted && (
            <p className="text-xs text-violet-400">Personalizado para o seu gosto</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={page <= 1 || loading}
            onClick={() => setPage((p) => p - 1)}
            className="rounded-xl border border-white/10 p-2 text-zinc-400 disabled:opacity-30 min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-xs text-zinc-500">{page} / {totalPages}</span>
          <button
            type="button"
            disabled={page >= totalPages || loading}
            onClick={() => setPage((p) => p + 1)}
            className="rounded-xl border border-white/10 p-2 text-zinc-400 disabled:opacity-30 min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {!preferences.quizCompleted && (
        <p className="rounded-xl border border-amber-500/30 bg-amber-950/20 px-4 py-3 text-xs text-amber-200">
          Responda o questionário acima para ver filmes escolhidos especialmente para você.
        </p>
      )}

      <GenreFilter selected={genres} onChange={setGenres} />

      {loading ? (
        <div className="grid grid-cols-2 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="aspect-[2/3] animate-pulse rounded-xl bg-zinc-800" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-white/10 p-8 text-center text-sm text-zinc-500">
          Nada encontrado. Tente outro gênero ou complete o questionário de preferências.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {items.map((item) => (
            <MediaCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </section>
  );
}
