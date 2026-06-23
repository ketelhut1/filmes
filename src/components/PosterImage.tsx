"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import type { MediaItem } from "@/lib/types";
import { posterUrl } from "@/lib/providers";
import { PosterPlaceholder } from "./PosterPlaceholder";

interface PosterImageProps {
  item: MediaItem;
  sizes?: string;
  className?: string;
}

export function PosterImage({ item, sizes, className = "object-cover" }: PosterImageProps) {
  const [src, setSrc] = useState<string | null>(() => posterUrl(item.posterPath));

  useEffect(() => {
    const initial = posterUrl(item.posterPath);
    if (initial) {
      setSrc(initial);
      return;
    }

    fetch(`/api/poster?id=${item.id}`)
      .then((r) => r.json())
      .then((d: { url?: string | null }) => {
        if (d.url) setSrc(d.url);
      })
      .catch(() => {});
  }, [item.id, item.posterPath]);

  if (!src) {
    return <PosterPlaceholder item={item} className="h-full w-full" />;
  }

  return (
    <Image
      src={src}
      alt={item.title}
      fill
      className={className}
      sizes={sizes ?? "(max-width: 640px) 50vw, 20vw"}
    />
  );
}
