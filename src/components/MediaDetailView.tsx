"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Check, Star, Clock, Tv } from "lucide-react";
import { getDetails } from "@/lib/media";
import type { MediaDetails, MediaType } from "@/lib/types";
import { PosterPlaceholder } from "./PosterPlaceholder";
import { backdropUrl, posterUrl, providerLogoUrl } from "@/lib/providers";
import { useApp } from "@/contexts/AppContext";

interface MediaDetailViewProps {
  id: number;
  mediaType: MediaType;
}

export function MediaDetailView({ id, mediaType }: MediaDetailViewProps) {
  const { history, markWatched } = useApp();
  const [details, setDetails] = useState<MediaDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(8);
  const [notes, setNotes] = useState("");
  const [saved, setSaved] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const existing = history.find((h) => h.mediaId === id && h.mediaType === mediaType);

  useEffect(() => {
    getDetails(id, mediaType)
      .then(setDetails)
      .catch(() => setDetails(null))
      .finally(() => setLoading(false));
  }, [id, mediaType]);

  useEffect(() => {
    if (existing) {
      setRating(existing.rating ?? 8);
      setNotes(existing.notes ?? "");
      setSaved(true);
    }
  }, [existing]);

  const handleMarkWatched = () => {
    if (!details) return;
    markWatched({
      mediaId: details.id,
      mediaType: details.mediaType,
      title: details.title,
      posterPath: details.posterPath,
      rating,
      notes: notes.trim() || undefined,
    });
    setSaved(true);
    setShowForm(false);
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
      </div>
    );
  }

  if (!details) {
    return (
      <div className="page-container py-20 text-center">
        <p className="text-zinc-400">Conteúdo não encontrado.</p>
        <Link href="/" className="mt-4 inline-block text-violet-400">
          Voltar ao início
        </Link>
      </div>
    );
  }

  const backdrop = backdropUrl(details.backdropPath);
  const poster = posterUrl(details.posterPath);
  const year = details.releaseDate?.slice(0, 4);

  return (
    <div className="pb-[calc(5rem+env(safe-area-inset-bottom))]">
      <div className="relative h-52">
        {backdrop ? (
          <Image src={backdrop} alt="" fill className="object-cover" priority />
        ) : (
          <PosterPlaceholder item={details} className="h-full w-full" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/60 to-transparent" />
        <Link
          href="/"
          className="absolute left-4 top-[calc(0.75rem+env(safe-area-inset-top))] flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm active:bg-black/80"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
      </div>

      <div className="page-container !pt-0 !pb-0 space-y-4">
        <div className="-mt-16 flex gap-4">
          {poster ? (
            <div className="relative h-36 w-24 shrink-0 overflow-hidden rounded-xl border-2 border-zinc-950 shadow-xl">
              <Image src={poster} alt={details.title} fill className="object-cover" />
            </div>
          ) : (
            <PosterPlaceholder item={details} className="h-36 w-24 shrink-0 rounded-xl border-2 border-zinc-950 shadow-xl" />
          )}
          <div className="flex flex-1 flex-col justify-end pb-1">
            <p className="text-xs uppercase tracking-wider text-violet-400">
              {mediaType === "movie" ? "Filme" : "Série"}
            </p>
            <h1 className="text-xl font-bold leading-tight text-white">{details.title}</h1>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-zinc-400">
              {year && <span>{year}</span>}
              {details.voteAverage > 0 && (
                <span className="flex items-center gap-0.5">
                  <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                  {details.voteAverage.toFixed(1)}
                </span>
              )}
              {details.runtime && (
                <span className="flex items-center gap-0.5">
                  <Clock className="h-3 w-3" />
                  {details.runtime} min
                </span>
              )}
              {details.numberOfSeasons && (
                <span className="flex items-center gap-0.5">
                  <Tv className="h-3 w-3" />
                  {details.numberOfSeasons} temp.
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {details.genres.map((g) => (
            <span key={g.id} className="rounded-full bg-white/5 px-2.5 py-1 text-xs text-zinc-400">
              {g.name}
            </span>
          ))}
        </div>

        {details.providers.length > 0 && (
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-zinc-500">
              Onde assistir
            </p>
            <div className="scroll-x-chips">
              {details.providers.map((p) => (
                <div
                  key={p.id}
                  className="flex shrink-0 items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2"
                >
                  {p.logoPath ? (
                    <Image
                      src={providerLogoUrl(p.logoPath)}
                      alt={p.name}
                      width={22}
                      height={22}
                      className="rounded"
                    />
                  ) : (
                    <span className="flex h-5 w-5 items-center justify-center rounded bg-violet-600/30 text-[10px] font-bold text-violet-300">
                      {p.name[0]}
                    </span>
                  )}
                  <span className="text-xs text-zinc-300">{p.name}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <p className="text-sm leading-relaxed text-zinc-300">
          {details.overview || "Sem sinopse disponível."}
        </p>

        {showForm && (
          <div className="rounded-2xl border border-white/10 bg-zinc-900/80 p-4 space-y-4">
            <h3 className="font-semibold text-white">
              {saved ? "Atualizar histórico" : "Marcar como assistido"}
            </h3>
            <div>
              <label className="text-xs text-zinc-500">Sua nota: {rating}/10</label>
              <input
                type="range"
                min={1}
                max={10}
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="mt-2 w-full accent-violet-500"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-500">Notas (opcional)</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="O que achou?"
                rows={3}
                className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-3 text-sm text-white placeholder:text-zinc-600 focus:border-violet-500/50 focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={handleMarkWatched}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3.5 text-sm font-semibold text-white active:bg-emerald-500 min-h-[48px]"
            >
              <Check className="h-4 w-4" />
              Salvar
            </button>
          </div>
        )}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-white/10 bg-zinc-950/95 px-4 py-3 backdrop-blur-xl pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
        <div className="mx-auto max-w-lg">
          <button
            type="button"
            onClick={() => (showForm ? handleMarkWatched() : setShowForm(true))}
            className={`flex w-full items-center justify-center gap-2 rounded-2xl py-4 text-sm font-semibold transition active:scale-[0.98] min-h-[52px] ${
              saved
                ? "bg-emerald-600/20 text-emerald-400 border border-emerald-500/30"
                : "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-lg shadow-violet-500/20"
            }`}
          >
            <Check className="h-5 w-5" />
            {saved ? (showForm ? "Salvar alterações" : "Assistido ✓ — Toque para editar") : "Marcar como assistido"}
          </button>
        </div>
      </div>
    </div>
  );
}
