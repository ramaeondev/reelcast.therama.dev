export type City = { slug: string; name: string };

export type Film = {
  filmId: string;
  title: string;
  releaseDate: string | null;
  languages: string[];
  trailerUrl: string | null;
  posterVertical: string | null;
  posterHorizontal: string | null;
  genres: string[];
  certificate: string | null;
  durationMin: number | null;
  cities: string[];
  status?: "upcoming" | "released" | "dropped";
};

export type ListResult<T> = { data: T[]; error?: string };
