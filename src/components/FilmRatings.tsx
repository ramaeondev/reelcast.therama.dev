import type { ReactNode } from "react";
import type { FilmRatings as Ratings } from "@/lib/movies.types";
import { cn } from "@/lib/utils";

const badge = "inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-semibold tabular-nums";

function Score({ label, title, children }: { label: string; title: string; children: ReactNode }) {
  return (
    <span title={title} className={cn(badge, "border text-foreground")}>
      <span className="sr-only">{label} </span>
      {children}
    </span>
  );
}

/**
 * Compact "IMDb 8.2 · MC 90 · 🍅 93% · 🍿 91%" line (full names in tooltips and for screen readers).
 * Renders nothing until ott-api has a score for the film.
 */
export function FilmRatings({
  ratings,
  className,
}: {
  ratings: Ratings | null | undefined;
  className?: string;
}) {
  if (!ratings) return null;
  const { imdb, imdbId, imdbVotes, metacritic, tomatometer, popcornmeter } = ratings;
  if (imdb == null && metacritic == null && tomatometer == null && popcornmeter == null)
    return null;
  const imdbTitle = `IMDb ${imdb?.toFixed(1)}/10${imdbVotes ? ` from ${imdbVotes.toLocaleString("en-IN")} votes` : ""}`;

  return (
    <p className={cn("flex flex-wrap items-center gap-1.5 text-xs", className)}>
      {imdb != null &&
        (imdbId ? (
          <a
            href={`https://www.imdb.com/title/${imdbId}/`}
            target="_blank"
            rel="noopener noreferrer"
            title={`${imdbTitle} (opens IMDb in a new tab)`}
            className={cn(
              badge,
              "relative z-10 bg-[#f5c518] font-bold text-black hover:brightness-95",
            )}
          >
            IMDb {imdb.toFixed(1)}
          </a>
        ) : (
          <span title={imdbTitle} className={cn(badge, "bg-[#f5c518] font-bold text-black")}>
            IMDb {imdb.toFixed(1)}
          </span>
        ))}
      {metacritic != null && (
        <Score label="Metacritic" title={`Metacritic Metascore: ${metacritic}/100`}>
          <span
            aria-hidden="true"
            className={cn(
              "inline-block size-2 rounded-sm",
              metacritic >= 61
                ? "bg-[#00ce7a]"
                : metacritic >= 40
                  ? "bg-[#ffbd3f]"
                  : "bg-[#ff6874]",
            )}
          />
          <span aria-hidden="true">MC</span> {metacritic}
        </Score>
      )}
      {tomatometer != null && (
        <Score
          label="Rotten Tomatoes Tomatometer"
          title={`Rotten Tomatoes Tomatometer (critics): ${tomatometer}% — ${tomatometer >= 60 ? "Fresh" : "Rotten"}`}
        >
          <span aria-hidden="true">{tomatometer >= 60 ? "🍅" : "🟢"}</span> {tomatometer}%
        </Score>
      )}
      {popcornmeter != null && (
        <Score
          label="Rotten Tomatoes Popcornmeter"
          title={`Rotten Tomatoes Popcornmeter (audience): ${popcornmeter}%`}
        >
          <span aria-hidden="true" className={popcornmeter >= 60 ? undefined : "grayscale"}>
            🍿
          </span>{" "}
          {popcornmeter}%
        </Score>
      )}
    </p>
  );
}
