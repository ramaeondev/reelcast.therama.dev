import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { apiGet } from "./movies.server";
import type { City, Film, ListResult } from "./movies.types";

const FALLBACK_ERROR = "Movie listings are unavailable right now. Please try again shortly.";

export const getCities = createServerFn({ method: "GET" }).handler(
  async (): Promise<ListResult<City>> => {
    try {
      const r = await apiGet<{ data: City[] }>("/api/v1/cities");
      return { data: r.data.map((c) => ({ slug: c.slug, name: c.name })) };
    } catch (e) {
      console.error(e);
      return { data: [], error: FALLBACK_ERROR };
    }
  },
);

export const getNowShowing = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ city: z.string() }).parse(d))
  .handler(async ({ data }): Promise<ListResult<Film>> => {
    try {
      const r = await apiGet<{ data: Film[] }>(
        `/api/v1/movies/now-showing?city=${encodeURIComponent(data.city)}`,
      );
      return { data: r.data };
    } catch (e) {
      console.error(e);
      return { data: [], error: FALLBACK_ERROR };
    }
  });

export const getComingSoon = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ city: z.string() }).parse(d))
  .handler(async ({ data }): Promise<ListResult<Film>> => {
    try {
      const r = await apiGet<{ data: Film[] }>(
        `/api/v1/movies/coming-soon?status=all&city=${encodeURIComponent(data.city)}`,
      );
      return { data: r.data };
    } catch (e) {
      console.error(e);
      return { data: [], error: FALLBACK_ERROR };
    }
  });
