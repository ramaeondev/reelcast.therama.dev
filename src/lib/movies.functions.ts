import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { apiGet } from "./movies.server";
import { enrichMoviesWithMdblist } from "./mdblist.server";
import type { Announcement, City, Film, ListResult, OttRelease } from "./movies.types";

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
      return { data: await enrichMoviesWithMdblist(r.data) };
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
      return { data: await enrichMoviesWithMdblist(r.data) };
    } catch (e) {
      console.error(e);
      return { data: [], error: FALLBACK_ERROR };
    }
  });

/** Fetch every current OTT release row, including publisher evidence, TMDB artwork and ratings. */
export const getOttReleases = createServerFn({ method: "GET" }).handler(
  async (): Promise<ListResult<OttRelease>> => {
    const pageSize = 200;
    const releases: OttRelease[] = [];
    try {
      for (let offset = 0; offset < 2_000; offset += pageSize) {
        const page = await apiGet<{ data: OttRelease[] }>(
          "/api/v1/ott-releases?limit=" + pageSize + "&offset=" + offset,
        );
        releases.push(...page.data);
        if (page.data.length < pageSize) break;
      }
      return { data: releases };
    } catch (e) {
      console.error(e);
      return {
        data: [],
        error: "OTT release listings are unavailable right now. Please try again shortly.",
      };
    }
  },
);

export const ARTICLE_STATUSES = ["done", "pending"] as const;
export type ArticleStatus = (typeof ARTICLE_STATUSES)[number];

/** done = AI analysis finished; pending = not analysed yet (queued, retrying or failed). */
const isDone = (a: Announcement) => a.ai.status === "done";

export const getAnnouncements = createServerFn({ method: "GET" })
  .inputValidator((d) =>
    z
      .object({
        limit: z.number().int().min(1).max(100),
        offset: z.number().int().min(0),
        status: z.enum(ARTICLE_STATUSES),
      })
      .parse(d),
  )
  .handler(async ({ data }): Promise<ListResult<Announcement>> => {
    try {
      const r = await apiGet<Announcement[]>(
        `/ott/announcements?status=${data.status}&limit=${data.limit}&offset=${data.offset}`,
      );
      // An ott-api build without the status filter ignores it; keep each tab to its own articles anyway.
      return { data: r.filter((a) => isDone(a) === (data.status === "done")) };
    } catch (e) {
      console.error(e);
      return { data: [], error: "Articles are unavailable right now. Please try again shortly." };
    }
  });

/** Article counts per tab, from the API's per-status counts (the list endpoint has no total). */
export const getAnnouncementTotals = createServerFn({ method: "GET" }).handler(
  async (): Promise<Record<ArticleStatus, number> | null> => {
    try {
      const r = await apiGet<{ byStatus: { status: string; n: number }[] }>(
        "/api/v1/announcements/stats",
      );
      const totals = { done: 0, pending: 0 };
      for (const row of r.byStatus) totals[row.status === "done" ? "done" : "pending"] += row.n;
      return totals;
    } catch (e) {
      console.error(e);
      return null;
    }
  },
);
