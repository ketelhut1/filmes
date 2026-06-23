"use client";

import { useState } from "react";
import { Search, X } from "lucide-react";
import { searchMulti } from "@/lib/media";
import type { MediaItem } from "@/lib/types";
import { MediaCard } from "./MediaCard";
import { useApp } from "@/contexts/AppContext";

export function SearchBar() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const { history } = useApp();

  const watchedSet = new Set(history.map((h) => `${h.mediaType}-${h.mediaId}`));

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setSearched(true);
    try {
      const data = await searchMulti(query.trim());
      setResults(data);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="space-y-4">
      <form onSubmit={handleSearch} className="relative">
        <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-500 pointer-events-none" />
        <input
          type="search"
          enterKeyHint="search"
          autoComplete="off"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar filmes e séries..."
          className="w-full rounded-2xl border border-white/10 bg-white/5 py-4 pl-12 pr-12 text-base text-white placeholder:text-zinc-500 focus:border-violet-500/50 focus:outline-none focus:ring-2 focus:ring-violet-500/20 min-h-[48px]"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setResults([]);
              setSearched(false);
            }}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </form>

      {loading && <p className="text-center text-sm text-zinc-500">Buscando...</p>}

      {searched && !loading && results.length === 0 && (
        <p className="text-center text-sm text-zinc-500">Nenhum resultado encontrado.</p>
      )}

      {results.length > 0 && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {results.map((item) => (
            <MediaCard
              key={`${item.mediaType}-${item.id}`}
              item={item}
              watched={watchedSet.has(`${item.mediaType}-${item.id}`)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
