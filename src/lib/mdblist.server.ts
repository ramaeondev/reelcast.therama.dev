import type { Film, FilmRatings } from "./movies.types";

const API_BASE = "https://api.mdblist.com";
const TIMEOUT_MS = 15_000;
const BATCH_SIZE = 100;

type MdRating = { source?: unknown; value?: unknown; votes?: unknown };
type MdMovie = {
  imdbid?: unknown;
  imdb_id?: unknown;
  ids?: { imdb?: unknown };
  ratings?: MdRating[];
};

const numeric = (value: unknown): number | null => {
  if (typeof value !== "number" && typeof value !== "string") return null;
  if (value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

function responseImdbId(movie: MdMovie): string | null {
  const id = movie.imdbid ?? movie.imdb_id ?? movie.ids?.imdb;
  return typeof id === "string" && /^tt\d+$/.test(id) ? id : null;
}

function toRatings(movie: MdMovie, imdbId: string): FilmRatings {
  const source = new Map<string, MdRating>();
  for (const rating of movie.ratings ?? []) {
    if (typeof rating.source === "string") source.set(rating.source.toLowerCase(), rating);
  }

  return {
    imdbId,
    imdb: numeric(source.get("imdb")?.value),
    imdbVotes: numeric(source.get("imdb")?.votes),
    metacritic: null,
    tomatometer: numeric(source.get("tomatoes")?.value),
    popcornmeter:
      numeric(source.get("popcorn")?.value) ??
      numeric(source.get("tomatoesaudience")?.value) ??
      numeric(source.get("audience")?.value),
  };
}

async function fetchRatings(ids: string[], apiKey: string): Promise<Map<string, FilmRatings>> {
  const results = new Map<string, FilmRatings>();
  for (let start = 0; start < ids.length; start += BATCH_SIZE) {
    const url = new URL(`${API_BASE}/imdb/movie/`);
    url.searchParams.set("apikey", apiKey);
    const response = await fetch(url, {
      method: "POST",
      headers: { accept: "application/json", "content-type": "application/json" },
      body: JSON.stringify({ ids: ids.slice(start, start + BATCH_SIZE) }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) throw new Error(`MDBList lookup failed with HTTP ${response.status}`);

    const data: unknown = await response.json();
    if (!Array.isArray(data)) throw new Error("MDBList returned an unexpected response");
    for (const item of data) {
      if (!item || typeof item !== "object") continue;
      const movie = item as MdMovie;
      const imdbId = responseImdbId(movie);
      if (imdbId && ids.includes(imdbId)) results.set(imdbId, toRatings(movie, imdbId));
    }
  }
  return results;
}

/** Enrich OTT API movie records with ratings from MDBList, on the server only. */
export async function enrichMoviesWithMdblist(films: Film[]): Promise<Film[]> {
  const apiKey = process.env.MDBLIST_API_KEY;
  if (!apiKey) return films;

  const ids = [
    ...new Set(films.map((film) => film.ratings?.imdbId).filter((id): id is string => !!id)),
  ];
  if (ids.length === 0) return films;

  try {
    const ratingsById = await fetchRatings(ids, apiKey);
    return films.map((film) => {
      const imdbId = film.ratings?.imdbId;
      const mdblist = imdbId ? ratingsById.get(imdbId) : undefined;
      if (!mdblist) return film;

      // Keep existing values when MDBList has not published a particular source yet.
      const current = film.ratings;
      return {
        ...film,
        ratings: {
          imdbId,
          imdb: mdblist.imdb ?? current?.imdb ?? null,
          imdbVotes: mdblist.imdbVotes ?? current?.imdbVotes ?? null,
          metacritic: null,
          tomatometer: mdblist.tomatometer ?? current?.tomatometer ?? null,
          popcornmeter: mdblist.popcornmeter ?? current?.popcornmeter ?? null,
        },
      };
    });
  } catch (error) {
    // Keep movie listings available when the optional ratings provider is unavailable.
    console.error(
      "MDBList ratings unavailable",
      error instanceof Error ? error.message : "unknown error",
    );
    return films;
  }
}
