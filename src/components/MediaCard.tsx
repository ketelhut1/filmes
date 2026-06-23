import Image from "next/image";
import Link from "next/link";
import { Star, CheckCircle2 } from "lucide-react";
import type { MediaItem } from "@/lib/types";
import { posterUrl } from "@/lib/providers";
import { PosterPlaceholder } from "./PosterPlaceholder";

interface MediaCardProps {
  item: MediaItem;
  watched?: boolean;
}

export function MediaCard({ item, watched }: MediaCardProps) {
  const href = `/titulo/?id=${item.id}&tipo=${item.mediaType}`;
  const image = posterUrl(item.posterPath);
  const year = item.releaseDate ? item.releaseDate.slice(0, 4) : "";

  return (
    <Link
      href={href}
      className="group relative flex flex-col overflow-hidden rounded-xl border border-white/5 bg-zinc-900/50 transition active:scale-[0.97] active:bg-zinc-900"
    >
      <div className="relative aspect-[2/3] overflow-hidden bg-zinc-800">
        {image ? (
          <Image
            src={image}
            alt={item.title}
            fill
            className="object-cover transition duration-300 group-hover:scale-105"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
          />
        ) : (
          <PosterPlaceholder item={item} className="h-full w-full" />
        )}
        {watched && (
          <div className="absolute right-2 top-2 rounded-full bg-emerald-500/90 p-1">
            <CheckCircle2 className="h-4 w-4 text-white" />
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-3 pt-10 opacity-0 transition group-active:opacity-100 sm:group-hover:opacity-100">
          <p className="line-clamp-3 text-xs text-zinc-300">{item.overview || "Sem sinopse."}</p>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <h3 className="line-clamp-2 text-sm font-semibold text-white group-hover:text-violet-300">
          {item.title}
        </h3>
        <div className="flex items-center justify-between text-xs text-zinc-500">
          <span>{year}</span>
          <span className="flex items-center gap-0.5">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            {item.voteAverage > 0 ? item.voteAverage.toFixed(1) : "—"}
          </span>
        </div>
        <span className="text-[10px] uppercase tracking-wider text-zinc-600">
          {item.mediaType === "movie" ? "Filme" : "Série"}
        </span>
      </div>
    </Link>
  );
}
