export type MediaType = "movie" | "tv";

export interface MediaItem {
  id: number;
  title: string;
  overview: string;
  posterPath: string | null;
  backdropPath: string | null;
  voteAverage: number;
  releaseDate: string;
  mediaType: MediaType;
  genreIds: number[];
}

export interface MediaDetails extends MediaItem {
  runtime?: number;
  numberOfSeasons?: number;
  numberOfEpisodes?: number;
  genres: { id: number; name: string }[];
  providers: WatchProvider[];
}

export interface WatchProvider {
  id: number;
  name: string;
  logoPath: string;
}

export interface WatchHistoryEntry {
  id: string;
  mediaId: number;
  mediaType: MediaType;
  title: string;
  posterPath: string | null;
  watchedAt: string;
  rating?: number;
  notes?: string;
}

export interface UserPreferences {
  selectedProviders: number[];
  region: string;
  favoriteGenres: string[];
  likedTitleIds: number[];
  mood: string;
  quizCompleted: boolean;
}
