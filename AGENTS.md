## Project rules
- Movie data comes from https://ott-api.therama.dev via server functions in src/lib/movies.functions.ts (avoids CORS; returns { data, error } fallback on failure).
- OTT releases use src/lib/ott-sample.ts until the OTT release API exists; swap the source there.
- Calendar view/date/city/platform live in URL search params, all optional with defaults in the component.
- Posters go through components/Poster.tsx, which falls back to a title card when PVR images fail to load.
