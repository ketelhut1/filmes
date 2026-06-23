import type { MediaType } from "./types";

export interface QuizTitle {
  id: number;
  title: string;
  mediaType: MediaType;
  genres: string[];
}

/** Títulos variados para o questionário "quais você curte?" */
export const QUIZ_TITLES: QuizTitle[] = [
  { id: 1, title: "Breaking Bad", mediaType: "tv", genres: ["Drama", "Crime"] },
  { id: 2, title: "Stranger Things", mediaType: "tv", genres: ["Ficção", "Terror"] },
  { id: 4, title: "Interestelar", mediaType: "movie", genres: ["Ficção", "Drama"] },
  { id: 6, title: "Vingadores: Ultimato", mediaType: "movie", genres: ["Ação", "Ficção"] },
  { id: 8, title: "Cidade de Deus", mediaType: "movie", genres: ["Drama", "Crime"] },
  { id: 13, title: "Wednesday", mediaType: "tv", genres: ["Comédia", "Terror"] },
  { id: 17, title: "O Auto da Compadecida", mediaType: "movie", genres: ["Comédia"] },
  { id: 18, title: "Parasita", mediaType: "movie", genres: ["Drama", "Thriller"] },
  { id: 19, title: "The Office", mediaType: "tv", genres: ["Comédia"] },
  { id: 25, title: "Bridgerton", mediaType: "tv", genres: ["Romance", "Drama"] },
  { id: 26, title: "O Iluminado", mediaType: "movie", genres: ["Terror", "Thriller"] },
  { id: 35, title: "The Witcher", mediaType: "tv", genres: ["Fantasia", "Aventura"] },
  { id: 36, title: "Titanic", mediaType: "movie", genres: ["Romance", "Drama"] },
  { id: 45, title: "Rick and Morty", mediaType: "tv", genres: ["Animação", "Comédia"] },
  { id: 16, title: "Matrix", mediaType: "movie", genres: ["Ficção", "Ação"] },
  { id: 37, title: "Chernobyl", mediaType: "tv", genres: ["Drama", "Documentário"] },
];

export function genresFromLikedIds(likedIds: number[], extraTitles: { id: number; genres: string[] }[] = QUIZ_TITLES): string[] {
  const set = new Set<string>();
  for (const t of extraTitles) {
    if (likedIds.includes(t.id)) t.genres.forEach((g) => set.add(g));
  }
  return [...set];
}
