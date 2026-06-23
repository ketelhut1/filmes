"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Dices, Film, Tv, RefreshCw } from "lucide-react";
import { getRandomSuggestion } from "@/lib/media";
import type { MediaItem, MediaType } from "@/lib/types";
import { posterUrl } from "@/lib/providers";
import { useApp } from "@/contexts/AppContext";
import { GenreFilter } from "./GenreFilter";

interface SurpriseMeProps {
  fullPage?: boolean;
}

export function SurpriseMe({ fullPage }: SurpriseMeProps) {
  const { preferences, history } = useApp();
  const [mediaType, setMediaType] = useState<MediaType>("movie");
  const [genres, setGenres] = useState<string[]>([]);
  const [suggestion, setSuggestion] = useState<MediaItem | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pick = async () => {
    if (!preferences.selectedProviders.length) {
      setError("Selecione pelo menos um streaming.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const watchedIds = history
        .filter((h) => h.mediaType === mediaType)
        .map((h) => h.mediaId);

      const filterGenres = genres.length ? genres : preferences.favoriteGenres;

      const result = await getRandomSuggestion(
        mediaType,
        preferences.selectedProviders,
        watchedIds,
        {
          genres: filterGenres,
          favoriteGenres: preferences.favoriteGenres,
          likedTitleIds: preferences.likedTitleIds,
          mood: preferences.mood,
        }
      );

      if (!result) {
        setError("Nada encontrado com esses filtros. Tente outro gênero ou streaming.");
        setSuggestion(null);
      } else {
        setSuggestion(result);
      }
    } catch {
      setError("Erro ao buscar sugestão. Verifique sua conexão.");
      setSuggestion(null);
    } finally {
      setLoading(false);
    }
  };

  const href = suggestion ? `/titulo/?id=${suggestion.id}&tipo=${suggestion.mediaType}` : "#";

  return (
    <section id="surpresa" className={fullPage ? "" : "scroll-mt-24"}>
      <div
        className={`overflow-hidden rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-950/50 via-zinc-900 to-fuchsia-950/30 ${
          fullPage ? "p-5" : "p-6 sm:p-8"
        }`}
      >
        <div className="space-y-4">
          <h2 className={`font-bold text-white ${fullPage ? "text-xl" : "text-2xl"}`}>
            Modo surpresa
          </h2>
          <p className="text-sm text-zinc-400">
            Escolha o gênero e sorteamos algo dos seus streamings com base no seu perfil.
          </p>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setMediaType("movie")}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-3 text-sm font-medium min-h-[48px] ${
                mediaType === "movie" ? "bg-violet-600 text-white" : "bg-white/5 text-zinc-400"
              }`}
            >
              <Film className="h-4 w-4" /> Filme
            </button>
            <button
              type="button"
              onClick={() => setMediaType("tv")}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-3 text-sm font-medium min-h-[48px] ${
                mediaType === "tv" ? "bg-violet-600 text-white" : "bg-white/5 text-zinc-400"
              }`}
            >
              <Tv className="h-4 w-4" /> Série
            </button>
          </div>

          <GenreFilter selected={genres} onChange={setGenres} />

          {preferences.quizCompleted && preferences.favoriteGenres.length > 0 && !genres.length && (
            <p className="text-xs text-violet-400">
              Usando seus gêneros favoritos: {preferences.favoriteGenres.join(", ")}
            </p>
          )}

          <button
            type="button"
            onClick={pick}
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 py-4 text-base font-semibold text-white disabled:opacity-50 min-h-[52px]"
          >
            {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Dices className="h-4 w-4" />}
            {loading ? "Sorteando..." : "Me surpreenda!"}
          </button>

          {error && <p className="text-sm text-rose-400">{error}</p>}

          {suggestion && (
            <Link
              href={href}
              className="flex w-full items-center gap-4 rounded-2xl border border-white/10 bg-black/30 p-4 active:scale-[0.98]"
            >
              {posterUrl(suggestion.posterPath, "w342") ? (
                <div className="relative h-28 w-20 shrink-0 overflow-hidden rounded-xl">
                  <Image src={posterUrl(suggestion.posterPath, "w342")!} alt={suggestion.title} fill className="object-cover" />
                </div>
              ) : (
                <div className="flex h-28 w-20 shrink-0 items-center justify-center rounded-xl bg-violet-600/30 text-lg font-bold text-white">
                  {suggestion.title.slice(0, 2)}
                </div>
              )}
              <div className="space-y-1">
                <p className="text-xs uppercase tracking-wider text-violet-400">Sua sugestão</p>
                <h3 className="font-bold text-white">{suggestion.title}</h3>
                <p className="line-clamp-2 text-xs text-zinc-400">{suggestion.overview}</p>
              </div>
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
