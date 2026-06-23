export const GENRES = [
  "Ação",
  "Drama",
  "Comédia",
  "Ficção",
  "Terror",
  "Romance",
  "Animação",
  "Crime",
  "Thriller",
  "Fantasia",
  "Aventura",
  "Documentário",
] as const;

export type Genre = (typeof GENRES)[number];

export const MOODS = [
  { id: "leve", label: "Algo leve e divertido", genres: ["Comédia", "Romance", "Animação"] },
  { id: "emocionante", label: "Emocionante e cheio de ação", genres: ["Ação", "Aventura", "Thriller"] },
  { id: "pensar", label: "Para pensar e refletir", genres: ["Drama", "Documentário", "Ficção"] },
  { id: "medo", label: "Assustador ou tenso", genres: ["Terror", "Thriller", "Crime"] },
  { id: "fantasia", label: "Mundo fantástico", genres: ["Fantasia", "Ficção", "Aventura"] },
] as const;

export function scoreByTaste(
  titleGenres: string[],
  favoriteGenres: string[],
  moodGenres: string[] = [],
  voteAverage = 0,
  likedGenres: string[] = []
): number {
  let score = voteAverage;
  for (const g of titleGenres) {
    if (favoriteGenres.includes(g)) score += 15;
    if (moodGenres.includes(g)) score += 8;
    if (likedGenres.includes(g)) score += 12;
  }
  return score;
}

export function getMoodGenres(moodId: string): string[] {
  const genres = MOODS.find((m) => m.id === moodId)?.genres;
  return genres ? [...genres] : [];
}
