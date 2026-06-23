"use client";

import { GENRES } from "@/lib/genres";

interface GenreFilterProps {
  selected: string[];
  onChange: (genres: string[]) => void;
  allowAll?: boolean;
}

export function GenreFilter({ selected, onChange, allowAll = true }: GenreFilterProps) {
  const toggle = (g: string) => {
    if (selected.includes(g)) {
      onChange(selected.filter((x) => x !== g));
    } else {
      onChange([...selected, g]);
    }
  };

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-zinc-300">Gênero</p>
      <div className="scroll-x-chips">
        {allowAll && (
          <button
            type="button"
            onClick={() => onChange([])}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium min-h-[40px] ${
              !selected.length ? "bg-violet-600 text-white" : "bg-white/5 text-zinc-400 border border-white/10"
            }`}
          >
            Todos
          </button>
        )}
        {GENRES.map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => toggle(g)}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium min-h-[40px] ${
              selected.includes(g)
                ? "bg-violet-600 text-white"
                : "bg-white/5 text-zinc-400 border border-white/10"
            }`}
          >
            {g}
          </button>
        ))}
      </div>
    </div>
  );
}
