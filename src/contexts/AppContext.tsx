"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { UserPreferences, WatchHistoryEntry } from "@/lib/types";
import {
  addToHistory,
  getHistory,
  getPreferences,
  removeFromHistory,
  savePreferences,
} from "@/lib/history";

interface AppContextValue {
  history: WatchHistoryEntry[];
  preferences: UserPreferences;
  markWatched: (entry: Omit<WatchHistoryEntry, "id" | "watchedAt">) => void;
  unmarkWatched: (id: string) => void;
  updatePreferences: (prefs: UserPreferences) => void;
  refreshHistory: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [history, setHistory] = useState<WatchHistoryEntry[]>([]);
  const [preferences, setPreferences] = useState<UserPreferences>({
    selectedProviders: [1, 2, 3, 4],
    region: "BR",
    favoriteGenres: [],
    likedTitleIds: [],
    mood: "",
    quizCompleted: false,
  });
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHistory(getHistory());
    setPreferences(getPreferences());
    setHydrated(true);
  }, []);

  const refreshHistory = useCallback(() => {
    setHistory(getHistory());
  }, []);

  const markWatched = useCallback(
    (entry: Omit<WatchHistoryEntry, "id" | "watchedAt">) => {
      addToHistory(entry);
      refreshHistory();
    },
    [refreshHistory]
  );

  const unmarkWatched = useCallback(
    (id: string) => {
      removeFromHistory(id);
      refreshHistory();
    },
    [refreshHistory]
  );

  const updatePreferences = useCallback((prefs: UserPreferences) => {
    savePreferences(prefs);
    setPreferences(prefs);
  }, []);

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <AppContext.Provider
      value={{ history, preferences, markWatched, unmarkWatched, updatePreferences, refreshHistory }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp deve ser usado dentro de AppProvider");
  return ctx;
}
