"use client";

import { useState } from "react";
import { Film, Tv } from "lucide-react";
import { DiscoverGrid } from "./DiscoverGrid";
import type { MediaType } from "@/lib/types";

export function MobileDiscoverTabs() {
  const [tab, setTab] = useState<MediaType>("movie");

  return (
    <div className="space-y-4">
      <div className="flex rounded-xl bg-white/5 p-1">
        <button
          type="button"
          onClick={() => setTab("movie")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-3 text-sm font-medium transition min-h-[44px] ${
            tab === "movie" ? "bg-violet-600 text-white shadow-lg" : "text-zinc-400"
          }`}
        >
          <Film className="h-4 w-4" />
          Filmes
        </button>
        <button
          type="button"
          onClick={() => setTab("tv")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-3 text-sm font-medium transition min-h-[44px] ${
            tab === "tv" ? "bg-violet-600 text-white shadow-lg" : "text-zinc-400"
          }`}
        >
          <Tv className="h-4 w-4" />
          Séries
        </button>
      </div>

      <DiscoverGrid
        key={tab}
        mediaType={tab}
        title={tab === "movie" ? "Filmes para você" : "Séries para você"}
      />
    </div>
  );
}
