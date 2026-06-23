"use client";

import { STREAMING_PROVIDERS } from "@/lib/providers";
import { useApp } from "@/contexts/AppContext";

export function ProviderFilter() {
  const { preferences, updatePreferences } = useApp();

  const toggle = (id: number) => {
    const selected = preferences.selectedProviders.includes(id)
      ? preferences.selectedProviders.filter((p) => p !== id)
      : [...preferences.selectedProviders, id];
    updatePreferences({ ...preferences, selectedProviders: selected });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium text-zinc-300">Seus streamings</h2>
        <button
          type="button"
          onClick={() =>
            updatePreferences({
              ...preferences,
              selectedProviders: STREAMING_PROVIDERS.map((p) => p.id),
            })
          }
          className="text-xs text-violet-400 active:text-violet-300 min-h-[44px] px-2"
        >
          Todos
        </button>
      </div>
      <div className="scroll-x-chips">
        {STREAMING_PROVIDERS.map((provider) => {
          const active = preferences.selectedProviders.includes(provider.id);
          return (
            <button
              key={provider.id}
              type="button"
              onClick={() => toggle(provider.id)}
              className={`shrink-0 rounded-full border px-4 py-2.5 text-xs font-medium transition min-h-[44px] active:scale-95 ${
                active
                  ? "border-violet-500/50 bg-violet-500/20 text-white"
                  : "border-white/10 bg-white/5 text-zinc-400"
              }`}
              style={active ? { boxShadow: `0 0 16px ${provider.color}33` } : undefined}
            >
              {provider.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
