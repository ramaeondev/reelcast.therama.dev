import type { FilmRatings as Ratings } from "@/lib/movies.types";
import { cn } from "@/lib/utils";

/** "IMDb 8.4 · Metacritic 90" line. Renders nothing until ott-api has a score for the film. */
export function FilmRatings({
  ratings,
  className,
}: {
  ratings: Ratings | null | undefined;
  className?: string;
}) {
  if (!ratings || (ratings.imdb == null && ratings.metacritic == null)) return null;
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
      {ratings.metacritic != null && (
        <span
          title={`Metacritic Metascore: ${ratings.metacritic}/100`}
          className="inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-semibold text-foreground"
        >
          <span
            aria-hidden="true"
            className={cn(
              "inline-block size-2 rounded-sm",
              ratings.metacritic >= 61
                ? "bg-[#00ce7a]"
                : ratings.metacritic >= 40
                  ? "bg-[#ffbd3f]"
                  : "bg-[#ff6874]",
            )}
          />
          Metacritic <span className="tabular-nums">{ratings.metacritic}</span>
        </span>
      )}
    </p>
  );
}
