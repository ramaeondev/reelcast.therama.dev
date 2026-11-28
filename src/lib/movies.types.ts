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

export type AnnouncementTitle = {
  title: string;
  kind: "movie" | "series" | string | null;
  platform: { slug: string; name: string } | null;
  platformText: string | null;
  releaseDate: string | null;
  dateText: string | null;
  languages: string[];
};

export type Announcement = {
  id: string;
  title: string;
  source_url: string;
  published_at: string;
  source_name: string;
  publisher: string;
  duplicate_count: number;
  image_url: string | null;
  ai: {
    status: "pending" | "done" | string;
    isOtt: boolean | null;
    category: string | null;
    summary: string | null;
    titles: AnnouncementTitle[];
  };
};
