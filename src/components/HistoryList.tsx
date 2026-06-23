"use client";

import Image from "next/image";
import Link from "next/link";
import { Star, Trash2, ExternalLink } from "lucide-react";
import { posterUrl } from "@/lib/providers";
import { useApp } from "@/contexts/AppContext";

export function HistoryList() {
  const { history, unmarkWatched } = useApp();

  if (!history.length) {
    return (
      <div className="rounded-2xl border border-dashed border-white/10 p-12 text-center">
        <p className="text-lg font-medium text-zinc-400">Nenhum título no histórico ainda</p>
        <p className="mt-2 text-sm text-zinc-600">
          Marque filmes e séries como assistidos para acompanhar o que você já viu.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-500"
        >
          Descobrir conteúdo
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {history.map((entry) => {
        const href = `/titulo/?id=${entry.mediaId}&tipo=${entry.mediaType}`;
        const image = posterUrl(entry.posterPath, "w342");
        const date = new Date(entry.watchedAt).toLocaleDateString("pt-BR", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        });

        return (
          <div
            key={entry.id}
            className="flex items-center gap-4 rounded-xl border border-white/5 bg-zinc-900/50 p-4 transition hover:border-white/10"
          >
            {image ? (
              <div className="relative h-20 w-14 shrink-0 overflow-hidden rounded-lg">
                <Image src={image} alt={entry.title} fill className="object-cover" />
              </div>
            ) : (
              <div className="flex h-20 w-14 shrink-0 items-center justify-center rounded-lg bg-zinc-800 text-xs text-zinc-600">
                N/A
              </div>
            )}

            <div className="min-w-0 flex-1">
              <Link href={href} className="group flex items-center gap-1.5">
                <h3 className="truncate font-semibold text-white group-hover:text-violet-300">
                  {entry.title}
                </h3>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-zinc-600 group-hover:text-violet-400" />
              </Link>
              <p className="text-xs text-zinc-500">
                {entry.mediaType === "movie" ? "Filme" : "Série"} · Assistido em {date}
              </p>
              {entry.rating && (
                <p className="mt-1 flex items-center gap-1 text-xs text-amber-400">
                  <Star className="h-3 w-3 fill-current" />
                  {entry.rating}/10
                </p>
              )}
              {entry.notes && (
                <p className="mt-1 line-clamp-1 text-xs text-zinc-500">{entry.notes}</p>
              )}
            </div>

            <button
              type="button"
              onClick={() => unmarkWatched(entry.id)}
              className="shrink-0 rounded-lg p-2 text-zinc-500 transition hover:bg-rose-500/10 hover:text-rose-400"
              title="Remover do histórico"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
