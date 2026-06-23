"use client";

import { useState } from "react";
import { ChevronRight, Sparkles, Film, Tv } from "lucide-react";
import { GENRES, MOODS } from "@/lib/genres";
import { QUIZ_TITLES } from "@/lib/quiz-titles";
import { useApp } from "@/contexts/AppContext";

const STEPS = ["Gêneros", "Filmes", "Humor"];

export function PreferenceQuiz() {
  const { preferences, updatePreferences } = useApp();
  const [step, setStep] = useState(0);
  const [genres, setGenres] = useState<string[]>(preferences.favoriteGenres);
  const [likedIds, setLikedIds] = useState<number[]>(preferences.likedTitleIds ?? []);
  const [mood, setMood] = useState(preferences.mood);

  if (preferences.quizCompleted) return null;

  const toggleGenre = (g: string) => {
    setGenres((prev) => (prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]));
  };

  const toggleLiked = (id: number) => {
    setLikedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const finish = () => {
    updatePreferences({
      ...preferences,
      favoriteGenres: genres,
      likedTitleIds: likedIds,
      mood,
      quizCompleted: true,
    });
  };

  return (
    <div className="rounded-2xl border border-violet-500/30 bg-gradient-to-br from-violet-950/40 to-zinc-900 p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-violet-400">
          <Sparkles className="h-5 w-5" />
          <span className="text-sm font-medium">Vamos personalizar para você</span>
        </div>
        <span className="text-xs text-zinc-500">
          {step + 1}/{STEPS.length}
        </span>
      </div>

      <div className="flex gap-1">
        {STEPS.map((label, i) => (
          <div
            key={label}
            className={`h-1 flex-1 rounded-full ${i <= step ? "bg-violet-500" : "bg-white/10"}`}
          />
        ))}
      </div>

      {step === 0 && (
        <>
          <h2 className="text-lg font-bold text-white">Quais gêneros você curte?</h2>
          <p className="text-sm text-zinc-400">Escolha um ou mais</p>
          <div className="flex flex-wrap gap-2">
            {GENRES.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => toggleGenre(g)}
                className={`rounded-full px-3 py-2 text-xs font-medium min-h-[40px] ${
                  genres.includes(g)
                    ? "bg-violet-600 text-white"
                    : "bg-white/5 text-zinc-400 border border-white/10"
                }`}
              >
                {g}
              </button>
            ))}
          </div>
          <button
            type="button"
            disabled={!genres.length}
            onClick={() => setStep(1)}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-3.5 text-sm font-semibold text-white disabled:opacity-40 min-h-[48px]"
          >
            Próximo <ChevronRight className="h-4 w-4" />
          </button>
        </>
      )}

      {step === 1 && (
        <>
          <h2 className="text-lg font-bold text-white">Quais destes você já curtiu?</h2>
          <p className="text-sm text-zinc-400">Marque os filmes e séries que você gostaria de ver mais parecidos</p>
          <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1">
            {QUIZ_TITLES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => toggleLiked(t.id)}
                className={`rounded-xl border px-3 py-3 text-left text-xs min-h-[56px] ${
                  likedIds.includes(t.id)
                    ? "border-violet-500 bg-violet-600/25 text-white"
                    : "border-white/10 bg-white/5 text-zinc-300"
                }`}
              >
                <span className="flex items-center gap-1 text-[10px] uppercase text-zinc-500 mb-0.5">
                  {t.mediaType === "movie" ? <Film className="h-3 w-3" /> : <Tv className="h-3 w-3" />}
                  {t.mediaType === "movie" ? "Filme" : "Série"}
                </span>
                <span className="font-medium leading-tight">{t.title}</span>
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => setStep(0)} className="flex-1 rounded-xl border border-white/10 py-3 text-sm text-zinc-400">
              Voltar
            </button>
            <button
              type="button"
              disabled={!likedIds.length}
              onClick={() => setStep(2)}
              className="flex-1 rounded-xl bg-violet-600 py-3 text-sm font-semibold text-white disabled:opacity-40"
            >
              Próximo
            </button>
          </div>
        </>
      )}

      {step === 2 && (
        <>
          <h2 className="text-lg font-bold text-white">O que você quer assistir hoje?</h2>
          <div className="space-y-2">
            {MOODS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMood(m.id)}
                className={`w-full rounded-xl border px-4 py-3.5 text-left text-sm min-h-[48px] ${
                  mood === m.id
                    ? "border-violet-500 bg-violet-600/20 text-white"
                    : "border-white/10 bg-white/5 text-zinc-300"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => setStep(1)} className="flex-1 rounded-xl border border-white/10 py-3 text-sm text-zinc-400">
              Voltar
            </button>
            <button
              type="button"
              disabled={!mood}
              onClick={finish}
              className="flex-1 rounded-xl bg-violet-600 py-3 text-sm font-semibold text-white disabled:opacity-40"
            >
              Concluir
            </button>
          </div>
        </>
      )}
    </div>
  );
}
