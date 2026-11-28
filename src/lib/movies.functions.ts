import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { apiGet } from "./movies.server";
import type { Announcement, City, Film, ListResult } from "./movies.types";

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

export const getAnnouncements = createServerFn({ method: "GET" })
  .inputValidator((d) =>
    z.object({ limit: z.number().int().min(1).max(100), offset: z.number().int().min(0) }).parse(d),
  )
  .handler(async ({ data }): Promise<ListResult<Announcement>> => {
    try {
      const r = await apiGet<Announcement[]>(
        `/ott/announcements?limit=${data.limit}&offset=${data.offset}`,
      );
      return { data: r };
    } catch (e) {
      console.error(e);
      return { data: [], error: "News is unavailable right now. Please try again shortly." };
    }
  });

/** Total stored articles, summed from the API's per-status counts (the list endpoint has no total). */
export const getAnnouncementsTotal = createServerFn({ method: "GET" }).handler(
  async (): Promise<{ total: number | null }> => {
    try {
      const r = await apiGet<{ byStatus: { n: number }[] }>("/api/v1/announcements/stats");
      return { total: r.byStatus.reduce((sum, row) => sum + row.n, 0) };
    } catch (e) {
      console.error(e);
      return { total: null };
    }
  },
);
