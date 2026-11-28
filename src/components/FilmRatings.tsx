import type { FilmRatings as Ratings } from "@/lib/movies.types";
import { cn } from "@/lib/utils";

/** "IMDb 8.4 · 🍅 91%" line. Renders nothing until ott-api has a score for the film. */
export function FilmRatings({
  ratings,
  className,
}: {
  ratings: Ratings | null | undefined;
  className?: string;
}) {
  if (!ratings || (ratings.imdb == null && ratings.rottenTomatoes == null)) return null;
  const imdbUrl = ratings.imdbId ? `https://www.imdb.com/title/${ratings.imdbId}/` : null;
  return (
    <p className={cn("flex flex-wrap items-center gap-1.5 text-xs", className)}>
      {ratings.imdb != null &&
        (imdbUrl ? (
          <a
            href={imdbUrl}
            target="_blank"
            rel="noopener noreferrer"
            title={`IMDb ${ratings.imdb.toFixed(1)}/10${ratings.imdbVotes ? ` from ${ratings.imdbVotes.toLocaleString("en-IN")} votes` : ""} (opens IMDb in a new tab)`}
            className="relative z-10 inline-flex items-center gap-1 rounded bg-[#f5c518] px-1.5 py-0.5 font-bold text-black hover:brightness-95"
          >
            IMDb <span className="tabular-nums">{ratings.imdb.toFixed(1)}</span>
          </a>
        ) : (
          <span className="inline-flex items-center gap-1 rounded bg-[#f5c518] px-1.5 py-0.5 font-bold text-black">
            IMDb <span className="tabular-nums">{ratings.imdb.toFixed(1)}</span>
          </span>
        ))}
      {ratings.rottenTomatoes != null && (
        <span
          title={`Rotten Tomatoes Tomatometer: ${ratings.rottenTomatoes}%`}
          className="inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-semibold text-foreground"
        >
          <span aria-hidden="true">{ratings.rottenTomatoes >= 60 ? "🍅" : "🤢"}</span>
          <span className="sr-only">Rotten Tomatoes</span>
          <span className="tabular-nums">{ratings.rottenTomatoes}%</span>
        </span>
      )}
    </p>
  );
}
