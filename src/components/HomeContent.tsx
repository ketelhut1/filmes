"use client";

import { ProviderFilter } from "@/components/ProviderFilter";
import { SearchBar } from "@/components/SearchBar";
import { MobileDiscoverTabs } from "@/components/MobileDiscoverTabs";
import { PreferenceQuiz } from "@/components/PreferenceQuiz";
import { useApp } from "@/contexts/AppContext";

export function HomeContent() {
  const { preferences, updatePreferences } = useApp();

  return (
    <div className="page-container">
      <section className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight text-white">
          O que assistir{" "}
          <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
            hoje?
          </span>
        </h1>
        <p className="text-sm text-zinc-400">
          {preferences.quizCompleted
            ? "Recomendações baseadas no que você gosta."
            : "Responda o questionário para recomendações personalizadas."}
        </p>
      </section>

      <PreferenceQuiz />

      {preferences.quizCompleted && (
        <div className="rounded-xl border border-violet-500/20 bg-violet-950/30 px-4 py-3 text-xs text-zinc-400 space-y-1">
          <p>
            <span className="text-violet-400 font-medium">Seu perfil:</span>{" "}
            {preferences.favoriteGenres.join(", ")}
          </p>
          {preferences.likedTitleIds.length > 0 && (
            <p>{preferences.likedTitleIds.length} títulos marcados como favoritos no questionário</p>
          )}
          <button
            type="button"
            onClick={() => updatePreferences({ ...preferences, quizCompleted: false })}
            className="text-violet-400 underline"
          >
            Refazer questionário
          </button>
        </div>
      )}

      <ProviderFilter />
      <SearchBar />
      <MobileDiscoverTabs />
    </div>
  );
}
