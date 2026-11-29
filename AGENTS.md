## Project rules
- Movie data comes from https://ott-api.therama.dev via server functions in src/lib/movies.functions.ts (avoids CORS; returns { data, error } fallback on failure).
- OTT releases come from /api/v1/ott-releases via the same server functions; keep article evidence, TMDB artwork and ratings attached to each calendar item.
- Calendar view/date/platform live in URL search params, all optional with defaults in the component.
- Posters go through components/Poster.tsx, which falls back to a title card when images fail to load.
